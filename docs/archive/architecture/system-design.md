# System Design & Runtime Mechanics

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/commons/filters/http-exception.filter.ts`, `apps/api/src/commons/guards/jwt-auth.guard.ts`, `apps/api/src/commons/utils/computeNextPayoutee.ts`, `apps/api/src/infrastructure/redis/redis.service.ts`, `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`, `apps/api/src/infrastructure/s3/s3.service.ts`, `apps/api/src/modules/groups/**`, `apps/api/src/modules/invites/**`, `apps/api/src/modules/payments/**`, `apps/api/src/modules/activity/**`, `apps/api/src/modules/notifications/**`, `apps/api/src/modules/websocket/**`, `apps/api/src/modules/ai/**`, `apps/api/src/modules/health/health.controller.ts`, `packages/shared-schemas/src/**`, `apps/web/src/shared/lib/axios.ts`, `apps/web/src/shared/providers/SocketProvider.tsx`, `apps/web/src/shared/utils/error.helper.ts`, `apps/web/src/shared/constants/financial-workflow.constants.ts`, `apps/web/src/features/groups/hooks/useGroupSocket.ts`, `apps/web/src/features/notifications/hooks/useNotificationSocket.ts`, `apps/web/src/features/chat/hooks/useChatUI.ts`, `apps/web/src/features/payments/hooks/useReceiptImageUpload.ts`, `apps/web/src/features/settings/components/AvatarUploader.tsx` |
| **Related Docs** | [Docs Index](../README.md), [System Architecture](./architecture.md), [Database Schema](./db-schema.md), [API Design](./api-design.md), [Security Architecture](./security.md), [User Flows](../design/user-flow.md), [Architecture Decisions](../engineering/decisions.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Group Lifecycle & Cycle / Round Scheduling

### 1.1 Computed Group Status State Machine
`Group` status is **computed dynamically** rather than stored as an enum column (`GroupsCoreService.getUsersGroup` in `apps/api/src/modules/groups/services/groups-core.service.ts` and `computeGroupCompletion` in `packages/shared-schemas/src/common/group-completion.ts`):

```mermaid
stateDiagram-v2
  [*] --> PENDING: POST /groups (startDate = null, inviteCode assigned)
  PENDING --> PENDING: Members join / accept Invite / claim slot / update rules
  PENDING --> [*]: DELETE /groups/:id (organizer only, pre-start)
  PENDING --> ACTIVE: POST /groups/:id/cycles (members >= 3, startDate set, inviteCode = null, Rounds created)
  ACTIVE --> ACTIVE: 4-Stage Payments & Payouts across Rounds
  ACTIVE --> COMPLETED: computeGroupCompletion().isComplete === true (CYCLE_CLOSED)
```

- **`PENDING` (`group.startDate === null`):** Accepts member joins (`POST /groups/memberships` via `inviteCode` or `PATCH /invites/:id/accept`), slot selection (`PATCH /groups/:id/members/me/slot` when `FREECHOOSING`), member removal (`DELETE /groups/:id/members/:memberUserId`), full rule edits (`PATCH /groups/:id`), and deletion (`DELETE /groups/:id`).
- **`ACTIVE` (`group.startDate !== null` and `!isComplete`):** `inviteCode` is cleared to `null`; invites, member joins/removals, slot edits, group deletion, and core rule modifications (`name`, `contributionAmount`, `maxMembers`, `billingCycle`, `payoutSequence`, `gracePeriodDays`, `latePenaltyAmount`) are blocked.
- **`COMPLETED` (`computeGroupCompletion(group).isComplete === true`):** All required verified payments, one-time non-participating organizer fees, and `RECEIVED` rounds are settled. Organizer announcements (`POST /groups/:id/announcements`) are also closed (`GroupsTurnsService.sendAnnouncement`).

### 1.2 `PayoutSequence` Slot Assignment Algorithms
`Membership.position` (unique per `(groupId, position)` and `>= 1`) determines turn order within each cycle:

1. **`MANUAL` (Default):** `GroupsMembersService.addMemberToGroupInTx` scans positions `1..maxMembers` and assigns the lowest untaken integer slot (`firstFree`). When `isOrganizerParticipating` is `true`, `GroupsCoreService.createGroup` assigns the organizer to Slot `#1` immediately.
2. **`FREECHOOSING`:** Members may pass an optional `position` on `POST /groups/memberships` (`joinGroupBodySchema`), falling back to `firstFree` if omitted, and can reassign their slot before cycle start via `PATCH /groups/:id/members/me/slot` (`GroupsTurnsService.selectSlot`). Slot updates catch Prisma `P2002` as `409 Conflict`.
3. **`RANDOM`:** Pre-start memberships initially occupy sequential `firstFree` slots. Upon `POST /groups/:id/cycles` (`GroupsCycleService.startGroupCycle`), `shuffle(Array.from({ length: memberships.length }, (_, i) => i + 1))` (`apps/api/src/modules/groups/utils/shuffleMembers.ts`, using `node:crypto` `randomInt`) generates random target positions. To update positions without violating `@@unique([groupId, position])`, `startGroupCycle` performs a **two-pass renumbering** inside the transaction: first moving memberships to `tempBase + i` (`tempBase = max(position) + memberships.length + 1`), then writing `targetPositions[i]`, batched via `Promise.all`.

### 1.3 Round Generation & Date Calculation
Inside `GroupsCycleService.startGroupCycle` (`apps/api/src/modules/groups/services/groups-cycle.service.ts`):
- Preconditions: caller is `organizerId`, `startDate === null`, and `memberships.length >= 3` (`GROUP_RULE_LIMITS.minMembersPerGroup`).
- Cancels any leftover `PENDING` `Invite` rows for the group and sets `inviteCode = null`.
- Generates `cycleDuration * finalMemberships.length` `Round` records (`cycleNumber` `1..cycleDuration`, `roundNumber` `1..finalMemberships.length`, `recipientId` = slot owner), with `cycleDuration` strictly capped at `1..10` (`GROUP_RULE_LIMITS.maxCyclesPerGroup`) across UI, Zod, and PostgreSQL `CHECK` constraints.
- Computes each round's `targetDate` using `calculateRoundTargetDate(startDate, step, billingCycle)` (`packages/shared-schemas/src/common/penalty-calculator.ts`):
  - `step = (c - 1) * finalMemberships.length + member.position`
  - `BILLING_CYCLE_DAYS` (`packages/shared-schemas/src/enums/billing-cycle.ts`): `DAILY: 1`, `WEEKLY: 7`, `BIMONTHLY: 15`, `MONTHLY: 30`, `QUARTERLY: 90` days.
  - `targetDate = new Date(startMs + step * intervalDays * 86_400_000)`.

### 1.4 Completion & Next-Payoutee Computation
- **`computeGroupCompletion` (`packages/shared-schemas/src/common/group-completion.ts`):**
  - Returns empty/false if `!group.startDate` or `memberCount <= 0`.
  - `totalRequiredPayments = cycleDuration * memberCount * memberCount` (every member pays once per round across all `cycleDuration * memberCount` rounds).
  - `isContributionsCollected`: count of `Payment` rows with `status === 'VERIFIED'` is `>= totalRequiredPayments`.
  - `areOrganizerFeesCollected`: if `organizerFeeAmount > 0`, every non-organizer member (`m.userId !== group.organizerId`) has at least one `VERIFIED` payment with `(p.organizerFeeAmount || 0) >= organizerFeeAmount`.
  - `totalRequiredPayouts = memberCount * cycleDuration`; `isFullyDistributed` requires count of `Round` rows in `COMPLETED_ROUND_STATUSES` (`Set(['RECEIVED'])`) to be `>= totalRequiredPayouts`.
  - `isComplete = isFullyCollected && isFullyDistributed`.
- **`computeNextPayoutee` (`apps/api/src/commons/utils/computeNextPayoutee.ts`):**
  - Filters `rounds` where `status !== 'RECEIVED'`, sorts ascending by `(cycleNumber, roundNumber)`, and maps the first round's `recipientId` to `memberships`.
- **User Dashboard Schedule (`PaymentsScheduleService.getNearestUnpaidContribution` in `apps/api/src/modules/payments/services/payments-schedule.service.ts`):**
  - Queries `findUserActiveGroupsWithMemberships(userId)`, filters out completed groups (`computeGroupCompletion(group).isComplete`), and computes both the user's earliest unpaid contribution (`computeNextUnpaidContribution`) and earliest upcoming payout (`computeNextUpcomingPayout`) for `GET /payments/nearest-due`.

### 1.5 Database Concurrency & Row-Locking Mechanics
- **Consistent `User -> Group` Lock Ordering:** `lockUserForUpdate(tx, userId)` is always acquired **before** `lockGroupForUpdate(tx, groupId)` in `GroupsMembersService.addMemberToGroupInTx`, eliminating cross-group join races and deadlocks.
- **`lockUserForUpdate(tx, userId)`:** Used by `GroupsCoreService.createGroup` (serializes `SUBSCRIPTION_PLAN_LIMITS` owned-group count AND participating `maxActiveJoinedGroupsPerUser: 3` check) and `GroupsMembersService.addMemberToGroupInTx` (serializes `maxActiveJoinedGroupsPerUser: 3`).
- **`lockGroupForUpdate(tx, groupId)`:** Used by `GroupsMembersService.addMemberToGroupInTx` & `removeMember`, `GroupsCycleService.startGroupCycle`, `GroupsCoreService.deleteGroup` & `updateGroup`, `GroupsTurnsService.selectSlot`, `PaymentsSubmissionService.submitPayment`, and `PaymentsPayoutService.disbursePayout` & `confirmPayoutReceipt`.

---

## 2. 4-Stage Payment & Payout State Transitions & Late Penalty Calculation

### 2.1 Non-Custodial 4-Stage Financial Lifecycle
Defined canonically in `apps/web/src/shared/constants/financial-workflow.constants.ts` (`FINANCIAL_LIFECYCLE_STAGES`, `NON_CUSTODIAL_BOUNDARY`):

```mermaid
sequenceDiagram
  autonumber
  actor Member as Member
  actor Organizer as Organizer
  actor Beneficiary as Beneficiary
  participant API as "PaymentsController / Services"
  participant DB as "PostgreSQL (Payment & Round)"
  participant WS as "ActivityService / NotificationsService"

  Note over Member,Beneficiary: Stage 1 - Off-platform transfer (GCash/Maya/Bank/Cash, 0% Siklo cut)
  Member->>API: POST /payments (roundId, method, ref, base64 proofUrl)
  API->>DB: Create/Update Payment (status=PENDING, or VERIFIED if Organizer self-attest)
  API->>WS: Broadcast activity.created + notify Organizer notification.created

  Note over Organizer,API: Stage 2 - Organizer verifies funds received off-platform
  alt Proof Valid
    Organizer->>API: PATCH /payments/:paymentId/verification
    API->>DB: updateMany(where status=PENDING) -> VERIFIED (ORGANIZER_APPROVED)
    API->>WS: Broadcast PAYMENT_VERIFIED + notify Member
  else Proof Invalid
    Organizer->>API: PATCH /payments/:paymentId/rejection (reason, optional proof)
    API->>DB: updateMany(where status=PENDING) -> REJECTED
    API->>WS: Broadcast PAYMENT_REJECTED + notify Member (member can resubmit)
  end

  Note over Organizer,Beneficiary: Stage 3 - All members VERIFIED -> Organizer transfers pool off-platform
  Organizer->>API: POST /payments/disbursements (roundId, method, ref, proofUrl)
  API->>DB: Verify all memberships paid + transitionRoundStatus(PENDING -> DISBURSED)
  API->>WS: Broadcast PAYOUT_DISBURSED + notify Beneficiary

  Note over Beneficiary,API: Stage 4 - Beneficiary confirms lump-sum payout receipt
  Beneficiary->>API: POST /payments/receipts (roundId, optional notes)
  API->>DB: transitionRoundStatus(DISBURSED -> RECEIVED) and check computeGroupCompletion
  API->>WS: Broadcast PAYOUT_RECEIVED (+ CYCLE_CLOSED if final round) + notify group
```

### 2.2 Payment & Round State Machines

```mermaid
stateDiagram-v2
  state "Payment (Per Member Per Round)" as PaymentSM {
    [*] --> PENDING: Member submits proof (POST /payments)
    [*] --> VERIFIED_SELF: Organizer self-attests (POST /payments)
    PENDING --> VERIFIED_APPROVED: Organizer approves (PATCH /payments/:id/verification)
    PENDING --> REJECTED: Organizer rejects (PATCH /payments/:id/rejection)
    REJECTED --> PENDING: Member resubmits (POST /payments)
  }

  state "Round (Per Cycle Turn)" as RoundSM {
    [*] --> ROUND_PENDING: Cycle started (RoundStatus.PENDING)
    ROUND_PENDING --> DISBURSED: All members VERIFIED + Organizer disburses (POST /payments/disbursements)
    DISBURSED --> RECEIVED: Beneficiary confirms receipt (POST /payments/receipts)
  }
```

### 2.3 Server-Side Rules & Atomicity
- **Current Collection Round Enforcement (`selectCurrentCollectionRound` in `apps/api/src/modules/payments/utils/selectCurrentCollectionRound.ts`):** Pure selector consuming `PaymentsRepository.findRoundsWithVerifiedPaymentCounts`. Finds the earliest `cycleNumber` that still has rounds with `< memberCount` verified payments or `status !== RECEIVED`, then selects the earliest `PENDING` round in that cycle with `< memberCount` verified payments. Payments for future rounds are rejected (`409 Conflict`).
- **Organizer Self-Attestation (`PaymentsSubmissionService.submitPayment`):** When `userId === group.organizerId`, `Payment` is stored immediately as `status: VERIFIED` with `verificationSource: ORGANIZER_SELF_ATTESTED`. Organizers are blocked (`409 Conflict`) from calling `verifyPayment` or `rejectPayment` on their own payment record.
- **One-Time Organizer Fee & Shared Due Math (`calculateContributionDue`):** For non-participating organizer groups (`organizerFeeAmount > 0`), both submission and `GET /payments/nearest-due` reuse `calculateContributionDue` (`apps/api/src/modules/payments/utils/paymentCalculator.ts`), charging `group.organizerFeeAmount` only on a non-organizer member's first verified contribution.
- **Optimistic Conditional Transitions (`PaymentsRepository`):**
  - `updatePaymentStatusVerified` and `updatePaymentStatusRejected` filter `where: { id, status: PaymentStatus.PENDING, updatedAt: expectedUpdatedAt }` (CAS guard) so concurrent approvals/rejections/resubmissions return `null` and throw `409 Conflict`.
  - `resubmitPaymentRecord` filters by allowed statuses (`[REJECTED]`, or `[REJECTED, PENDING]` for organizer self-attestation).
  - `transitionRoundStatus` filters `where: { id: roundId, status: currentStatus }` for `PENDING -> DISBURSED` and `DISBURSED -> RECEIVED` under `lockGroupForUpdate`, with round-order checks executed inside `$transaction`.
- **Resubmission Penalty Clock Cap:** On resubmission, `penaltyReferenceTime = min(now, existingPayment.createdAt)` so members are not penalized for organizer review delays.

### 2.4 Late Penalty Calculation
Computed deterministically from `packages/shared-schemas/src/common/penalty-calculator.ts` and invoked server-side by `calculateContributionDue` and client-side for preview by `usePaymentSubmissionForm`:

1. `effectiveDeadline`: normalized to UTC `23:59:59.999Z` on `targetDate`'s UTC calendar date plus `Math.max(0, gracePeriodDays)` days (so sub-day `startDate` times incur `0` overdue days on the due date itself).
2. `daysOverdue = now <= effectiveDeadline ? 0 : Math.ceil((now - effectiveDeadline) / 86_400_000)`
3. `penaltyAmount = (daysOverdue <= 0 || latePenaltyRate <= 0 || contributionAmount <= 0) ? 0 : Math.round(daysOverdue * (contributionAmount * (latePenaltyRate / 100)))`
4. `totalAmount = contributionAmount + penaltyAmount + organizerFeeAmount` (verified by PostgreSQL `Payment_totalAmount_check`).

*Note:* `Group.latePenaltyAmount` stores a whole-number daily percentage rate (`0..10`), not a flat peso amount.

---

## 3. Real-Time WebSocket Room Model

### 3.1 Handshake, Room Authorization & Event Flow

```mermaid
sequenceDiagram
  autonumber
  participant Client as "Web Client (useNotificationSocket / useGroupSocket)"
  participant Gateway as "WebsocketGateway (Socket.IO)"
  participant DB as "PostgreSQL (Prisma)"
  participant Service as "Domain Service + WebsocketService"

  Client->>Gateway: Connect (withCredentials true, transports ['websocket'])
  Gateway->>Gateway: engine.opts.allowRequest rejects mismatched Origin (and missing Origin in production)
  Gateway->>Gateway: server.use parses access_token cookie & verifies JWT
  Gateway->>DB: User.findUnique(sub) -> verify sessionVersion === payload.sessionVersion
  DB-->>Gateway: Authenticated userId
  Gateway->>Gateway: handleConnection -> client.join('user_' + userId)

  Client->>Gateway: emit('join-group', groupId)
  Gateway->>Gateway: Validate groupId with uuidSchema
  Gateway->>DB: Group.findFirst(id=groupId, organizerId=userId OR memberships some userId)
  alt Authorized
    Gateway->>Gateway: client.join(groupId)
  else Unauthorized or Invalid UUID
    Gateway-->>Client: Ignore join + log warning
  end

  Service->>DB: Commit transaction (createActivity / createNotification)
  Service->>Gateway: Post-commit broadcastActivity(groupId, activity)
  Gateway-->>Client: emit('activity.created') to room groupId
  Service->>Gateway: sendUserNotification(userId, notification)
  Gateway-->>Client: emit('notification.created') to room user_<userId>
```

### 3.2 Room & Event Contract
- **Personal Room (`user_<userId>`):** Joined automatically in `WebsocketGateway.handleConnection`. Receives `notification.created` events from `NotificationsService`.
- **Group Room (`<groupId>`):** Joined explicitly via `join-group` (validated with `uuidSchema` and checked against `Group.organizerId` or `Membership`) and left via `leave-group`. Receives `activity.created` events from `ActivityService.broadcastActivity`.
- **Post-Commit Broadcast Rule:** Domain services (`GroupsCoreService`, `GroupsCycleService`, `GroupsMembersService`, `GroupsTurnsService`, `InvitesService`, `PaymentsSubmissionService`, `PaymentsPayoutService`) pass `tx` into `ActivityService.createActivity(data, tx)` (which suppresses emission while `tx` is open) and call `activityService.broadcastActivity(...)` only after `prisma.$transaction` commits.
- **Eviction & Forced Disconnect:**
  - `WebsocketService.evictUserFromGroup(userId, groupId)` executes `server.in('user_' + userId).socketsLeave(groupId)` **before** broadcasting `ROTATED` activity when a member is removed (`GroupsMembersService.removeMember`).
  - `WebsocketService.disconnectUser(userId)` executes `server.in('user_' + userId).disconnectSockets(true)` on `AuthService.signOut`, email changes in `UsersService.updateUserProfile`, and `UsersService.changeUserPassword`.
  - `WebsocketGateway` verifies JWT `exp` on handshake & `join-group` and schedules an auto-disconnect timer (`expiryTimer`) at token expiry.
- **Frontend Consumers (Single Shared `SocketProvider`):**
  - `SocketProvider` (`apps/web/src/shared/providers/SocketProvider.tsx`) opens one shared connection inside `DashboardClientLayout.tsx` and disconnects on `"Unauthorized"` `connect_error`.
  - `useNotificationSocket`: listens for `notification.created`, prepends to `["notifications"]` cache, and invalidates via shared `invalidatePaymentQueries` (plus `pending-invites` & `notifications`).
  - `useGroupSocket`: emits `join-group` / `leave-group` and invalidates on reconnect (`hasConnectedOnceRef`) and `activity.created`.
- **Scaling Note:** `WebsocketGateway` uses Socket.IO's single-node in-memory adapter without `@socket.io/redis-adapter`; multi-instance API scaling requires adding a Redis pub/sub adapter (`[TBD — Owner Decision Required]`).

---

## 4. Redis Caching & Rate-Limiting Fallback Behavior

### 4.1 Current Redis Scope
Redis (`apps/api/src/infrastructure/redis/redis.service.ts`, `ioredis` with `maxRetriesPerRequest: 2`, `enableOfflineQueue: false`, `connectTimeout: 3000`) is used strictly for **distributed rate limiting** (`RateLimitService`) and **`/health` checks** (`HealthController`). There is **no general Redis response/query cache**; client-side caching uses TanStack Query (`staleTime: 60s`, `retry: 1` in `TanstackQueryProvider.tsx`).

### 4.2 Rate Limit Policies & In-Memory Fallback
Canonical quota table (`12` config-driven `RateLimiterRedis` + `RateLimiterMemory` pairs) lives in [Security Architecture](./security.md#61-redis-backed-rate-limiting-with-in-memory-fallback).

### 4.3 Outage Handling
- **Startup (`RedisService.onModuleInit`):** Pings Redis; if unavailable, logs a warning and allows the NestJS app to continue booting.
- **Rate Limiting (`RateLimitService`):** Uses `rejectIfRedisNotReady: true` and falls back to `RateLimiterMemory` when Redis fails, throwing `TooManyRequestsException` (`429`) with `retryAfterSeconds` from either store.
- **Health Check (`HealthController.check`):** Caches `200 OK` payloads for `3s` (`CACHE_TTL_MS = 3_000`), fast-paths non-`ready` Redis to `redis: 'degraded'`, bounds `ping()` to a `1s` timeout, and returns `503 ServiceUnavailableException` if PostgreSQL (`SELECT 1`) fails.

---

## 5. AI Assistant Architecture

```mermaid
sequenceDiagram
  autonumber
  actor User as Authenticated User
  participant ChatUI as "ChatUI.tsx / useChatUI.ts"
  participant Ctrl as "AiController (POST /chat)"
  participant RL as RateLimitService
  participant Svc as AiService
  participant Tool as prepareGroupCreationTool
  participant LLM as "Gemini 2.0 Flash (Prod) / Ollama qwen3:4b (Non-Prod)"

  User->>ChatUI: Opens /chat
  alt subscriptionPlan !== PREMIUM
    ChatUI-->>User: Renders 'Upcoming Premium' gate card (no API call)
  else subscriptionPlan === PREMIUM
    User->>ChatUI: Submits prompt
    ChatUI->>Ctrl: POST /chat (last <= 30 messages, 1-2000 char text parts)
    Ctrl->>Ctrl: JwtAuthGuard + ZodValidationPipe(chatRequestSchema)
    Svc->>Svc: Verify DB user.subscriptionPlan === PREMIUM (else 403)
    Svc->>RL: consumeAiChatAttempt(userId) (20 / 15m)
    Svc->>LLM: generateText(model, SIKLO_SYSTEM_PROMPT, stopWhen isStepCount(5), tools)
    opt LLM invokes prepareGroupCreation
      LLM->>Tool: Validate args via createGroupSchema
      Tool-->>LLM: { action CREATE_GROUP, requiresConfirmation true, payload }
    end
    LLM-->>Svc: { text, toolResults }
    Svc-->>Ctrl: { reply, toolResults }
    Ctrl-->>ChatUI: JSON response
    ChatUI-->>User: Renders message + Prepared Group Draft card linking to /group/create
  end
```

- **Environment Provider Switching (`AiService.getModel` in `apps/api/src/modules/ai/ai.service.ts`):**
  - Checks `user.subscriptionPlan === SubscriptionPlan.PREMIUM` **before** consuming `aiChat` rate-limit points.
  - When `NODE_ENV === 'production'`: calls `google('gemini-2.0-flash')` (`@ai-sdk/google`), gated at startup by `GOOGLE_GENERATIVE_AI_API_KEY` in `apps/api/src/configs/env.schema.ts`.
  - When `NODE_ENV !== 'production'` (`development` / `test`): dynamically imports `ollama-ai-provider-v2` (a `devDependency`) via `await import('ollama-ai-provider-v2')` and calls `createOllama({ baseURL: 'http://localhost:11434/api' })('qwen3:4b')`.
  - Enforces `maxOutputTokens: 1024` and `AbortSignal.timeout(25_000)`; maps upstream `429` to `TooManyRequestsException(60)` and other failures to `503 ServiceUnavailableException`.
- **Non-Mutating Tool Safety & Draft Handoff:** `SIKLO_SYSTEM_PROMPT` (`apps/api/src/commons/context/ai.context.ts`) forbids inventing balances or mutating DB state. `AiToolRegistry` exposes only `prepareGroupCreationTool` (`apps/api/src/modules/groups/ai/create-group.tool.ts`). On the client, `ChatWorkspace.tsx` saves the draft via `groupDraftStorage.ts` (`sessionStorage`) and links to `/group/create`, where `useCreateGroupController.ts` hydrates fields (including `isOrganizerParticipating` & `organizerFeeAmount`).

---

## 6. Media & Proof Storage Current State

| Capability | Active Implementation (`Implemented & Active`) |
| --- | --- |
| **Client Capture & Upload** | `useReceiptImageUpload.ts` (`<= 5 MB`, offscreen `<canvas>` EXIF-stripped `Blob`) and `AvatarUploader.tsx` + `cropImage.ts` (`400x400` JPEG `Blob`, `<= 2 MB`) upload on form submit via `uploadImageToS3.ts` (`POST /uploads/presign` -> direct S3 `PUT`, no cookies, per-`Blob` retry cache) |
| **Key Format & Validation** | `createPresignedUploadSchema`, `optionalProofSchema`, and `safeAvatarUrlSchema` enforce `{resources}/{userId}/{category}/{unique_uuid}.{file_extension}` (`jpg\|png\|webp`). `UploadsService.validateUploadedImage` checks prefix ownership, S3 `HeadObject` size/MIME, and 12-byte range magic bytes before DB writes (auto-deleting invalid S3 objects) |
| **API Transport & Signing** | `apps/api/src/main.ts` enforces a uniform `100kb` JSON limit across all routes. `S3Service` (`requestChecksumCalculation: 'WHEN_REQUIRED'`) signs `300s` download URLs on reads (`GET /users/me`, `GET /groups`, `GET /groups/:id` after peer redaction, `GET /payments`) and deletes replaced/removed old objects post-commit |
| **Persistence & Env** | S3 object keys stored in existing nullable columns (`User.avatarUrl`, `Payment.proofUrl`, `Payment.rejectionProofUrl`, `Round.disbursementProofUrl`). `AWS_*` vars are optional in `dev`/`test` and required in `production`; `NEXT_PUBLIC_S3_ORIGIN` extends web CSP `img-src` and `connect-src` |

---

## 7. Error Propagation & Request Tracing

```mermaid
sequenceDiagram
  autonumber
  participant UI as "UI Hook / Form"
  participant Axios as "Axios Client (apps/web/src/shared/lib/axios.ts)"
  participant Main as "Express Middleware (main.ts)"
  participant GuardPipe as "JwtAuthGuard / ZodValidationPipe"
  participant Handler as "Controller / Service / Prisma"
  participant Filter as HttpExceptionFilter

  UI->>Axios: api.post / patch / get (withCredentials true, timeout 30s)
  Axios->>Main: HTTP Request (+ optional x-request-id)
  Main->>Main: Origin guard (403 on cross-site unsafe) & JSON parser (413 if > limit)
  Main->>GuardPipe: JwtAuthGuard (401) -> ParseUUIDPipe / ZodValidationPipe (400)
  GuardPipe->>Handler: Execute domain logic / Prisma query
  Handler-->>Filter: Throw HttpException / Prisma P2002 / P2025 / Error
  Filter->>Filter: Sanitize x-request-id or randomUUID()
  Filter-->>Axios: JSON statusCode, code, message, retryAfterSeconds, path, timestamp, requestId
  alt 401 on Protected Route (excluding /users/me/password)
    Axios->>UI: window.location.replace('/signin')
  else Other 4xx / 5xx
    Axios-->>UI: Reject Promise -> getApiErrorMessage() -> Sonner toast / inline alert
  end
```

### 7.1 `HttpExceptionFilter` Normalization (`apps/api/src/commons/filters/http-exception.filter.ts`)
- **Request Tracing (`requestId`):** Accepts incoming `x-request-id` header only if it matches `/^[A-Za-z0-9_-]{1,64}$/`; otherwise generates a server `randomUUID()`. Logs `requestId`, `method`, `path`, and stack trace internally on `500` failures while returning a generic `'An unexpected error occurred'` message with `code: 'INTERNAL_ERROR'`.
- **Exception Mapping:**
  - `HttpException`: preserves HTTP status and `message`; if `status === 429` and `retryAfterSeconds` is present (`TooManyRequestsException`), emits HTTP header `Retry-After: <seconds>` and includes `retryAfterSeconds` in JSON.
  - `Prisma.PrismaClientKnownRequestError`: maps `P2002` to `409 Conflict` (inspecting `meta.target` or `@prisma/adapter-pg`'s `meta.driverAdapterError.cause.constraint.fields` for `email` / `contactNumber` messages) and `P2025` to `404 Not Found`.
  - Exposed body-parser `4xx` errors (`expose === true`, e.g., `413 Payload Too Large`): preserves status and message.
- **Path Sanitization:** Outputs `request.path` (not `originalUrl`) so query strings are omitted from error responses.

### 7.2 Frontend Interceptor & Error Extraction
- **Axios Client (`apps/web/src/shared/lib/axios.ts`):** Configured with `baseURL: url.api` (resolved in `apps/web/src/shared/config/url.ts`, defaulting to `"http://localhost:3001"`), `timeout: 30000`, and `withCredentials: true`. On `401`, redirects to `/signin` via `window.location.replace("/signin")` whenever `isProtectedRoutePath(window.location.pathname)` is `true` and the request URL does not include `"/users/me/password"` (allowing wrong-current-password feedback in Security Settings without forced sign-out).
- **Message Extraction (`apps/web/src/shared/utils/error.helper.ts`):** `getApiErrorMessage` reads `error.response.data.message` (string or array joined by `", "`) or falls back to `data.error`, `error.message`, or a caller-provided default.
