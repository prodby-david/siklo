# REST API & WebSocket Contract

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/commons/**`, `apps/api/src/infrastructure/**`, `apps/api/src/modules/**/*.controller.ts`, `apps/api/src/modules/**/*.service.ts`, `apps/api/src/modules/**/*.repository.ts`, `apps/api/src/modules/websocket/**`, `packages/shared-schemas/src/**`, `apps/web/src/shared/lib/axios.ts`, `apps/web/src/shared/config/url.ts`, `apps/web/src/shared/providers/SocketProvider.tsx`, `apps/web/src/features/**/api/*.ts`, `apps/web/src/features/**/hooks/use*Socket.ts` |
| **Related Docs** | [System Architecture](./architecture.md), [System Design](./system-design.md), [Database Schema](./db-schema.md), [Security Architecture](./security.md), [Functional Requirements](../requirements/functional-requirements.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Known Issues](../project-management/known-issues.md), [Realignment Backlog](../project-management/backlog.md) |

---

## 1. API Transport, Base URL & Cross-Cutting Policies

### 1.1 Base URL & Versioning
- **Server Runtime:** NestJS 11 on Express 5 (`apps/api/src/main.ts`), listening on `PORT` (default `3001`, validated via `envSchema`).
- **Route Prefix & Versioning:** No global prefix (such as `/api` or `/v1`) is configured. Routes are mounted directly at root (for example, `POST /auth/signin`, `GET /groups`, `GET /health`).
  - API versioning strategy and deprecation policy: `[TBD — Owner Decision Required]`.
  - OpenAPI / Swagger schema generation: **Not Implemented / Out of Scope** (contracts are enforced via Zod schemas in `packages/shared-schemas/src/`).
- **Web Client Configuration:**
  - REST client (`apps/web/src/shared/lib/axios.ts`): `axios.create({ baseURL: url.api, timeout: 30000, withCredentials: true })`.
  - Base URL config (`apps/web/src/shared/config/url.ts`): `url.api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"` and `url.websocket = process.env.NEXT_PUBLIC_WEBSOCKET_URL || url.api`, with both build args wired through `docker-compose.prod.yaml` and `apps/web/Dockerfile`.

### 1.2 CORS, Proxy Trust & Origin Guard
- **Proxy Trust:** `app.set('trust proxy', trustProxy)` in `apps/api/src/main.ts` reads `TRUST_PROXY` (`0..5`, default `0`, validated in `apps/api/src/configs/env.schema.ts`) so deployments explicitly match their reverse-proxy hop count.
- **CORS:** `app.enableCors({ origin: [frontendOrigin], credentials: true })`, where `frontendOrigin = new URL(FRONTEND_URL).origin`.
- **Unsafe-Method Origin Guard (`apps/api/src/main.ts`):** For every request whose method is not `GET`, `HEAD`, or `OPTIONS`, Express middleware before NestJS routing blocks disallowed origins using `normalizeOrigin` with HTTP `403` and the standardized `buildErrorResponse` envelope (`statusCode`, `code`, `message: "Request origin is not allowed"`, `path`, `timestamp`, `requestId`) when an `Origin` header mismatches or an `access_token` cookie lacks a matching `Origin`. Unauthenticated unsafe calls (such as `POST /auth/signin` or `POST /users`) without an `Origin` header are allowed for non-browser tests/tools.

### 1.3 Auth Cookie Contract (`access_token`)
Session state uses a single HttpOnly cookie (`apps/api/src/modules/auth/auth.constants.ts`, `apps/api/src/modules/token/token.module.ts`):
- **Cookie Name:** `access_token`
- **Token Format:** JWT signed with `JWT_ACCESS_TOKEN` (`expiresIn: '1d'`), payload `{ sub: string, sessionVersion: number }`.
- **Cookie Attributes:**
  - `httpOnly: true`
  - `secure: process.env.NODE_ENV === 'production'`
  - `sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'`
  - `path: '/'`
  - `maxAge: 86400000` (24 hours, set on `POST /auth/signin` and `POST /users`, and refreshed on `PATCH /users/me/profile` email changes; cleared via `res.clearCookie('access_token', getAccessTokenCookieOptions())` on `POST /auth/signout` and `PATCH /users/me/password`).

### 1.4 Request Validation & Body Size Limits
- **Validation Pipes:**
  - Request bodies (and `GET /groups?status=...`) use `ZodValidationPipe` (`apps/api/src/commons/pipes/zod-validation.pipe.ts`) backed by `@siklo/shared-schemas` (including `chatRequestSchema`).
  - `ZodValidationPipe` throws `400 BadRequestException` containing **only the first issue** (`error.issues[0]` formatted as `<dot.path>: <message>` or `<message>`).
  - Route UUID parameters (`:id`, `:groupId`, `:memberUserId`, `:paymentId`, `:notificationId`) and optional `?groupId=` on `GET /payments` use NestJS `ParseUUIDPipe` (`400 Bad Request` on invalid UUIDs).
  - Schemas using `.strict()` (rejecting unknown keys with `400`) are: `submitPaymentSchema`, `paymentSubmissionFormSchema`, `rejectPaymentSchema`, `disbursePayoutSchema`, `confirmPayoutReceiptSchema`, and `chatRequestSchema`. Other DTO schemas rely on Zod's default key-stripping behavior.
- **Tiered JSON Payload Limits (`apps/api/src/main.ts`):** `NestFactory.create(AppModule, { bodyParser: false })` delegates parsing to `configureApp`:
  - **Default limit:** `100kb` (`json({ limit: '100kb' })` and `urlencoded({ extended: false, limit: '100kb' })`).
  - **Large-body routes (`4` routes, `8mb` JSON limit via `LARGE_BODY_ROUTES`):**

| Method | Path Pattern (`LARGE_BODY_ROUTES`) | Purpose |
| --- | --- | --- |
| `POST` | `/^\/payments\/?$/` | Base64 receipt `proofUrl` (up to `7_000_000` chars via `optionalProofSchema`) |
| `POST` | `/^\/payments\/disbursements\/?$/` | Base64 payout `proofUrl` (up to `7_000_000` chars via `optionalProofSchema`) |
| `PATCH` | `/^\/payments\/[^/]+\/rejection\/?$/` | Base64 `rejectionProofUrl` (up to `7_000_000` chars via `optionalProofSchema`) |
| `PATCH` | `/^\/users\/me\/profile\/?$/` | Base64 profile `avatarUrl` (up to `2_000_000` chars via `safeAvatarUrlSchema`) |

### 1.5 Standardized Error Envelope (`HttpExceptionFilter`)
All NestJS exceptions, Prisma `PrismaClientKnownRequestError` codes `P2002`/`P2025`, and exposed Express `4xx` body-parser errors (such as `413 PayloadTooLargeError`) pass through `HttpExceptionFilter` (`apps/api/src/commons/filters/http-exception.filter.ts`):

```json
{
  "statusCode": 429,
  "code": "REQUEST_ERROR",
  "message": "Too many login attempts. Please try again later.",
  "retryAfterSeconds": 842,
  "path": "/auth/signin",
  "timestamp": "2026-12-14T22:20:53.000Z",
  "requestId": "9f8c2a1b-4c2d-4a91-8e6a-0c7a5f3b9d10"
}
```

- **`code`:** `'INTERNAL_ERROR'` for HTTP `500`, `'REQUEST_ERROR'` for all other handled errors.
- **`message`:** `string | string[]`; masked to `'An unexpected error occurred'` for `500` errors (stack logged server-side).
- **`path`:** `request.path` (query strings are stripped before serialization and logging).
- **`requestId`:** Preserves incoming `x-request-id` header if it matches `/^[A-Za-z0-9_-]{1,64}$/`; otherwise generates a UUID via `randomUUID()`. Returned in JSON body (not echoed as a response header).
- **`429` Rate Limit Semantics:** Sets HTTP response header `Retry-After: <retryAfterSeconds>` and includes `retryAfterSeconds` in the JSON body.
- **Prisma Error Mapping:**
  - `P2002` -> HTTP `409 Conflict`: `email` target -> `'Email is already used.'`, `contactNumber` target -> `'Contact number is already in use.'`, other targets -> `'A record with this <targets> already exists.'` (or generic fallback).
  - `P2025` -> HTTP `404 Not Found`: `'Requested record was not found'`.
- **Client 401 Redirect Interceptor (`apps/web/src/shared/lib/axios.ts`):** When an HTTP `401` occurs on a protected path (`isProtectedRoutePath(window.location.pathname)`) and the request URL does not include `/users/me/password`, the browser redirects to `/signin` via `window.location.replace("/signin")`.

---

## 2. REST API Endpoint Inventory

Summary across all `9` active NestJS controllers (`11` feature modules; `UploadsModule` removed, `S3Module` parked in `infrastructure/s3/`): **34 active HTTP endpoints** across `auth`, `users`, `groups`, `invites`, `payments`, `activity`, `notifications`, `ai`, and `health`. Rate-limit quotas and Redis/memory fallback behavior are maintained canonically in [Security Architecture](./security.md#61-redis-backed-rate-limiting-with-in-memory-fallback).

### 2.1 Auth (`apps/api/src/modules/auth/auth.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /auth/signin` | Public (unsafe-method Origin check applies if `Origin` or cookie present) | `login` + `loginIp` + `loginEmail` (see [security.md](./security.md)) | Body: `signInSchema` (`email` trimmed/lowercased email, `password` 1..72 chars) | `201`: `{ message: "Login successful" }` + `Set-Cookie: access_token` (`HttpOnly`, 24h)<br>`400`, `401`, `429` | Implemented & Active |
| `POST /auth/signout` | Public (reads `req.cookies?.access_token` directly; unsafe-method Origin check applies) | `auth-signout` | None | `201`: `{ message: "Logout successful" }` + clears `access_token` cookie; if token verifies, increments `User.sessionVersion` (CAS) and disconnects user's WebSockets | Implemented & Active |

### 2.2 Users (`apps/api/src/modules/users/users.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /users` | Public (`100kb` default JSON body limit) | `signup` | Body: `createUserSchema` (`name` 2..100, `email` <=255, `password` 8..72, `contactNumber` `/^09\d{9}$/`; omits `avatarUrl`) | `201`: `{ message: "Account successfully created." }` + `Set-Cookie: access_token`<br>`400`, `409` (email/contactNumber conflict), `429` | Implemented & Active |
| `GET /users/me` | `JwtAuthGuard` | None | None | `200`: `{ id, email, name, avatarUrl, subscriptionPlan, contactNumber, paymentAccounts, createdAt }`<br>`401`, `404` | Implemented & Active |
| `PATCH /users/me/profile` | `JwtAuthGuard` (`8mb` JSON body route) | `profile-write` | Body: `userProfileSettingSchema` (`signupBaseSchema` minus `password`, plus optional `currentPassword` <=72 required when changing `email`) | `200`: `{ message: "Profile updated successfully." }` (on email change: increments `sessionVersion`, disconnects WS, refreshes `access_token` cookie)<br>`400` (missing/wrong `currentPassword` on email change), `401`, `409` (email/contactNumber `P2002`), `413`, `429` | Implemented & Active |
| `PATCH /users/me/password` | `JwtAuthGuard` | `passwordChange` | Body: `changePasswordSchema` (`currentPassword`, `newPassword`, `confirmNewPassword` 8..72 chars; `newPassword !== currentPassword` and matches confirmation) | `200`: `{ message: "Password changed successfully." }` + clears `access_token` cookie, increments `sessionVersion`, disconnects user's WebSockets<br>`400`, `401`, `404`, `429` | Implemented & Active |
| `PATCH /users/me/payment-accounts` | `JwtAuthGuard` | `profile-write` | Body: `paymentAccountDetailsSchema` (GCash/Maya/Bank names `""` or <=100 chars; GCash/Maya `""` or `/^09\d{9}$/`; Bank `""` or `/^\d{7,15}$/`; at least 1 non-empty account number required) | `200`: `{ message: "Payment accounts updated successfully." }`<br>`400`, `401`, `429` | Implemented & Active |

### 2.3 Groups (`apps/api/src/modules/groups/groups.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /groups` | `JwtAuthGuard` | `group-write` | Body: `createGroupSchema` (`name` 3..50, `description` <=500 opt, `contributionAmount` int 50..10000, `cycleDuration` int `1..10`, `billingCycle`, `payoutSequence`, `maxMembers` int 3..50, `allowedPaymentMethods` 1..3 deduped default `["CASH"]`, `paymentDetails` <=500 opt, `gracePeriodDays` 0..7 default 0, `latePenaltyAmount` 0..10 default 0, `isOrganizerParticipating` bool default true, `organizerFeeAmount` int 0..1000 default 0 with participating/fee superRefine) | `201`: `{ message: "Group created successfully", group }` (if participating, checks `maxActiveJoinedGroupsPerUser: 3` -> `409` and auto-creates `Membership` at slot `1`; broadcasts `ROTATED` or `ANNOUNCEMENT` WS activity)<br>`400`, `401`, `403` (missing organizer digital payment account or plan limit `maxActiveOwnedGroups` / `maxMembersPerGroup`), `409` (duplicate name or `>= 3` active joined groups when participating), `429` | Implemented & Active |
| `POST /groups/memberships` | `JwtAuthGuard` | `group-write` | Body: `joinGroupBodySchema` (`inviteCode` trimmed length `12`, optional positive int `position` for `FREECHOOSING`) | `201`: `{ message: "Group joined successfully", groupId }` (locks `User -> Group` `FOR UPDATE`, broadcasts `ROTATED` WS activity)<br>`400`, `401`, `403` (non-participating organizer), `404` (invalid code), `409` (started, already member, full, `>= 3` active joined groups, invalid/taken slot), `429` | Implemented & Active |
| `POST /groups/:id/cycles` | `JwtAuthGuard` + Organizer check | `group-write` | Param: `id` (`ParseUUIDPipe`) | `201`: Updated `Group` record via `GroupsCycleService` (`startDate` set, `inviteCode` cleared to `null`, `PENDING` invites cancelled, `Round` rows created; broadcasts `CYCLE_STARTED` activity + `ANNOUNCEMENT` user notifications)<br>`400`, `401`, `403`, `404`, `409` (already started or `< 3` members), `429` | Implemented & Active |
| `GET /groups` | `JwtAuthGuard` | None | Query: `status` (optional `ACTIVE \| PENDING \| COMPLETED` via `groupStatusQuerySchema`) | `200`: Up to `50` of caller's organized or joined `Group` records with `_count.memberships`, `memberships` (no `paymentAccounts`), recent `20` activities (`PAYMENT_VERIFIED`, `PAYOUT_DISBURSED`, `PAYOUT_RECEIVED`, `CYCLE_STARTED`, `CYCLE_CLOSED`, `ANNOUNCEMENT`), `payments` summary, `rounds`, `inviteCode` (organizer only), `isCycleDone`, `status`<br>`400`, `401` | Implemented & Active |
| `GET /groups/:id` | `JwtAuthGuard` + Member/Organizer check | None | Param: `id` (`ParseUUIDPipe`) | `200`: Full `Group` with `organizer` (`id, name, contactNumber`), `inviteCode` (organizer only), `memberships` (`user.paymentAccounts` redacted for peers), `rounds` (disbursement proof/ref/notes redacted for non-organizer/non-recipient), `payments` (proof/ref/rejection fields redacted for peers), `nextPayoutee`<br>`400`, `401`, `404` (hidden if missing or non-member) | Implemented & Active |
| `POST /groups/:id/announcements` | `JwtAuthGuard` + Organizer check | `group-write` | Param: `id` (`ParseUUIDPipe`)<br>Body: `sendAnnouncementSchema` (`message` trimmed 1..1000 chars) | `201`: `{ message: "Announcement posted successfully", activity }` (broadcasts `ANNOUNCEMENT` WS activity)<br>`400`, `401`, `403`, `404`, `409` (group completed), `429` | Implemented & Active |
| `DELETE /groups/:id/members/:memberUserId` | `JwtAuthGuard` + Organizer check | `group-write` | Params: `id` (`ParseUUIDPipe`), `memberUserId` (`ParseUUIDPipe`) | `200`: `{ message: "Member removed successfully", memberUserId }` (cancels `ACCEPTED` invites, evicts member from WS group room before broadcasting `ROTATED` activity)<br>`400`, `401`, `403` (not organizer or targeting organizer), `404`, `409` (already started), `429` | Implemented & Active |
| `PATCH /groups/:id/members/me/slot` | `JwtAuthGuard` + Participating Member check | `group-write` | Param: `id` (`ParseUUIDPipe`)<br>Body: `selectSlotSchema` (`position` coerced int >= 1) | `200`: `{ message: "Slot selected successfully", position }` (broadcasts `ROTATED` WS activity on change)<br>`400`, `401`, `403` (non-participating organizer), `404`, `409` (started, not `FREECHOOSING`, out-of-range, or slot occupied), `429` | Implemented & Active |
| `DELETE /groups/:id` | `JwtAuthGuard` + Organizer check | `group-write` | Param: `id` (`ParseUUIDPipe`) | `200`: `{ message: "Group deleted successfully" }` (deletes group; DB cascades child rows; requires `!startDate` and no other members joined)<br>`400`, `401`, `403`, `404`, `409` (already started or other members still joined), `429` | Implemented & Active |
| `PATCH /groups/:id` | `JwtAuthGuard` + Organizer check | `group-write` | Param: `id` (`ParseUUIDPipe`)<br>Body: `updateGroupSchema` (partial core fields + deduped `allowedPaymentMethods`, `paymentDetails`; post-start rejects core edits) | `200`: `{ message: "Group updated successfully", group }` (broadcasts `ANNOUNCEMENT` WS activity)<br>`400` (core edits post-start), `401`, `403` (not organizer, missing payment account, or `maxMembers` > plan limit), `404`, `409` (group completed, capacity < occupied slots, or duplicate name), `429` | Implemented & Active |

### 2.4 Invites (`apps/api/src/modules/invites/invites.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /invites` | `JwtAuthGuard` + Organizer check | `invite-write` | Body: `createInviteSchema` (`groupId` UUID, `email` trimmed/lowercased email) | `201`: Created/re-opened `Invite` with `group`, `organizer`, `invitee` (emits `SYSTEM` WS notification to invitee)<br>`400` (self-invite or bad input), `401`, `404` (user email or organizer's group not found), `409` (started, full, already member, or already `PENDING`/`ACCEPTED`), `429` | Implemented & Active |
| `GET /invites` | `JwtAuthGuard` | None | None | `200`: Up to `50` `PENDING` invites for `inviteeId = userId` ordered by `createdAt desc`<br>`401` | Implemented & Active |
| `PATCH /invites/:id/accept` | `JwtAuthGuard` + Invitee ownership check | `invite-write` | Param: `id` (`ParseUUIDPipe`) | `200`: `{ ...invite, status: "ACCEPTED", position }` (locks `User -> Group`, adds membership via `addMemberToGroupInTx`, broadcasts `ROTATED` WS activity)<br>`400`, `401`, `403`, `404`, `409` (not `PENDING`, started, full, or `>= 3` active joined groups), `429` | Implemented & Active |
| `PATCH /invites/:id/decline` | `JwtAuthGuard` + Invitee ownership check | `invite-write` | Param: `id` (`ParseUUIDPipe`) | `200`: `{ id, status: "DECLINED" }`<br>`400`, `401`, `404`, `409` (not `PENDING`), `429` | Implemented & Active |

### 2.5 Payments & Payouts (`apps/api/src/modules/payments/payments.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /payments` | `JwtAuthGuard` + Member check (`8mb` JSON body route) | `payment-write` | Body: `submitPaymentSchema` (`.strict()`: `roundId` UUID, `paymentMethod`, `referenceNumber` <=100, `proofUrl` via `optionalProofSchema`; non-`CASH` requires `referenceNumber` >=3 chars and non-empty `proofUrl`) | `201`: `{ message, payment }` (organizer self-payments auto-set `VERIFIED` + `ORGANIZER_SELF_ATTESTED`; member payments set `PENDING` + notify organizer; resubmission caps penalty clock at `min(now, existingPayment.createdAt)` and guards status predicate; broadcasts `PAYMENT` or `PAYMENT_VERIFIED` WS activity)<br>`400`, `401`, `403`, `404`, `409` (not started, round closed/not current, already verified/pending), `413`, `429` | Implemented & Active |
| `PATCH /payments/:paymentId/verification` | `JwtAuthGuard` + Organizer check | `payment-write` | Param: `paymentId` (`ParseUUIDPipe`) | `200`: `{ message: "Payment verified successfully", payment }` (CAS `PENDING -> VERIFIED` with `ORGANIZER_APPROVED`, broadcasts `PAYMENT_VERIFIED` activity, notifies payer)<br>`400`, `401`, `403`, `404`, `409` (self-verification or not `PENDING`), `429` | Implemented & Active |
| `PATCH /payments/:paymentId/rejection` | `JwtAuthGuard` + Organizer check (`8mb` JSON body route) | `payment-write` | Param: `paymentId` (`ParseUUIDPipe`)<br>Body: `rejectPaymentSchema` (`.strict()`: `rejectionReason` 5..300 chars, `rejectionProofUrl` via `optionalProofSchema`) | `200`: `{ message: "Payment rejected successfully", payment }` (CAS `PENDING -> REJECTED`, broadcasts `PAYMENT_REJECTED` activity, notifies payer)<br>`400`, `401`, `403`, `404`, `409` (self-rejection or not `PENDING`), `413`, `429` | Implemented & Active |
| `GET /payments` | `JwtAuthGuard` + Organizer check | None | Query: `groupId` (`ParseUUIDPipe({ optional: true })`) | `200`: Up to `100` `PENDING` payments (`createdAt asc`) served by `PaymentsScheduleService` for caller's owned group (or all owned groups if `groupId` omitted) with `user`, `round`, `group`<br>`400`, `401`, `403`, `404` | Implemented & Active |
| `GET /payments/nearest-due` | `JwtAuthGuard` | None | None | `200`: `{ nextContributionAmount, nearestDueDate, dueGroupName, dueGroupId, activeGroupsCount, nextPayoutDate, nextPayoutAmount, nextPayoutGroupName, nextPayoutGroupId }` (uses shared `calculateContributionDue`)<br>`401` | Implemented & Active |
| `POST /payments/disbursements` | `JwtAuthGuard` + Organizer check (`8mb` JSON body route) | `payment-write` | Body: `disbursePayoutSchema` (`.strict()`: `roundId` UUID, `paymentMethod`, `referenceNumber` <=100, `proofUrl` via `optionalProofSchema`; non-`CASH` requires `referenceNumber` >=3 chars and `proofUrl`) | `201`: `{ success: true, message, round, poolTotal, recipientName }` (round-order check inside `$transaction`, requires all members `VERIFIED`, CAS `PENDING -> DISBURSED`, broadcasts `PAYOUT_DISBURSED` activity, notifies non-organizer recipient)<br>`400` (incomplete round payments or disallowed method), `401`, `403`, `404`, `409` (wrong order/status), `413`, `429` | Implemented & Active |
| `POST /payments/receipts` | `JwtAuthGuard` + Recipient Member check | `payment-write` | Body: `confirmPayoutReceiptSchema` (`.strict()`: `roundId` UUID, `notes` <=200 opt) | `201`: `{ success: true, message, round, poolTotal }` (`lockGroupForUpdate`, CAS `DISBURSED -> RECEIVED`, broadcasts `PAYOUT_RECEIVED` and optional `CYCLE_CLOSED` activity, notifies organizer/members)<br>`400`, `401`, `403` (not recipient/member), `404`, `409` (not `DISBURSED`), `429` | Implemented & Active |

### 2.6 Activity (`apps/api/src/modules/activity/activity.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `GET /groups/:groupId/activities` | `JwtAuthGuard` + Member/Organizer check | None | Param: `groupId` (`ParseUUIDPipe`) | `200`: Up to `50` latest `Activity` records (`createdAt desc`) including `user: { id, name }`<br>`400`, `401`, `403` (if non-member or group absent) | Implemented & Active |

### 2.7 Notifications (`apps/api/src/modules/notifications/notifications.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `GET /notifications` | `JwtAuthGuard` | None | None | `200`: Up to `50` latest `Notification` records for `userId` (`createdAt desc`)<br>`401` | Implemented & Active |
| `PATCH /notifications/:notificationId/read-status` | `JwtAuthGuard` + Owner filter | `notification-write` | Param: `notificationId` (`ParseUUIDPipe`) | `200`: `{ count: 1 }` (`Notification` updated `isRead = true`)<br>`400`, `401`, `404`, `429` | Implemented & Active |
| `PATCH /notifications/read-status` | `JwtAuthGuard` | `notification-write` | None | `200`: `{ count: number }` (all unread notifications for `userId` marked read)<br>`401`, `429` | Implemented & Active |

### 2.8 AI Assistant (`apps/api/src/modules/ai/ai.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `POST /chat` | `JwtAuthGuard` + `SubscriptionPlan.PREMIUM` check in `AiService` (checked **before** rate limit) | `aiChat` | Body: `chatRequestSchema` (`.strict()` from `@siklo/shared-schemas`: `messages` 1..30 items, `role` `'user' \| 'assistant'`, `parts` 1..20 `{ type: 'text', text: trimmed 1..2000 }`) | `201`: `{ reply: string, toolResults }` (`maxOutputTokens: 1024`, `25s` timeout, non-mutating `prepareGroupCreation` tool; **Backend-Enforced / UI Coming Soon** for non-`PREMIUM` plans)<br>`400`, `401`, `403`, `429` (quota or upstream `429`), `503` (provider unavailable) | **Backend-Enforced / UI Coming Soon** |

### 2.9 Health (`apps/api/src/modules/health/health.controller.ts`)

| Method & Path | Auth Guard | Rate Limit Policy | Request Validation | Response Shape & Status | Maturity |
| --- | --- | --- | --- | --- | --- |
| `GET /health` | Public | None | None | `200`: `{ status: "ok", database: "ok", redis: "ok" \| "degraded" }` (cached `3s`; non-ready Redis fast-path + `1s` ping timeout; `redis` omitted if `RedisService` absent)<br>`503`: Database unreachable (`ServiceUnavailableException`) | Implemented & Active |

### 2.10 Infrastructure S3 Scaffold (`apps/api/src/infrastructure/s3/s3.service.ts`) — Parked Post-MVP

Empty `UploadsModule` / `UploadsController` / `UploadsService` stubs were removed during MVP stabilization (`BL-008`), while `S3Service` (`@Global() S3Module`) remains parked in `apps/api/src/infrastructure/s3/` for Post-MVP object-storage migration. All request DTOs live in `@siklo/shared-schemas` (`BL-018`).

---

## 3. WebSocket Contract (`WebsocketGateway` & `WebsocketService`)

### 3.1 Connection, Origin Check & Authentication
Verified in `apps/api/src/modules/websocket/websocket.gateway.ts`:
- **Transport:** Socket.IO (`@WebSocketGateway()` default namespace `/`) sharing the NestJS HTTP port (`3001`). Frontend hooks (`useNotificationSocket`, `useGroupSocket`) connect with `{ withCredentials: true, transports: ["websocket"] }`.
- **Engine.IO Origin Policy (`afterInit`):**
  - `server.engine.use(...)`: sets `Access-Control-Allow-Origin: allowedOrigin`, `Access-Control-Allow-Credentials: true`, and `Vary: Origin` when `req.headers.origin === allowedOrigin` (`new URL(FRONTEND_URL).origin`), handling `OPTIONS` preflight with `204`.
  - `server.engine.opts.allowRequest`: blocks handshakes with `'Origin not allowed'` when `origin !== allowedOrigin`, and in `NODE_ENV === 'production'` blocks missing `Origin` headers with `'Origin header is required'`.
- **Handshake JWT & Session Middleware (`server.use`):**
  1. Parses `client.handshake.headers.cookie` via `cookie.parseCookie` for `access_token`.
  2. Verifies JWT via `TokenService.verifyAccessToken(accessToken)` (enforces non-expired `exp`).
  3. Queries `prisma.user.findUnique({ where: { id: payload.sub }, select: { sessionVersion: true } })` and rejects (`new Error('Unauthorized')`) if missing or `user.sessionVersion !== payload.sessionVersion`.
  4. Attaches `client.data.user = payload.sub` and `client.data.exp = payload.exp`.
- **Room Auto-Join & Expiry Disconnect (`handleConnection`):** Schedules an auto-disconnect timer (`expiryTimer`, unref'd) for `payload.exp`, joins personal room `user_<userId>`, and clears the timer in `handleDisconnect`. `handleJoinGroup` re-checks `client.data.exp` before joining.

### 3.2 Client-to-Server Events

| Event Name | Payload Validation | Authorization & Behavior | Client Usage |
| --- | --- | --- | --- |
| `join-group` | `roomId` validated via `uuidSchema.safeParse(roomId)` | Queries `Group` where `id = validRoomId` AND (`organizerId = userId` OR `memberships.some.userId = userId`). Joins Socket.IO room `<groupId>` on success; silently drops & warns on invalid UUID or unauthorized access. | Emitted by `apps/web/src/features/groups/hooks/useGroupSocket.ts` on `connect`. |
| `leave-group` | `roomId` validated via `uuidSchema.safeParse(roomId)` | Calls `client.leave(parsedRoomId.data)`. | Emitted by `useGroupSocket` cleanup when navigating away from a group while keeping the shared `SocketProvider` connected. |

### 3.3 Server-to-Client Events & Emitter Matrix

| Event Name | Target Room | Payload Shape | Verified Backend Emitters | Frontend Subscribers & Behavior |
| --- | --- | --- | --- | --- |
| `activity.created` | `<groupId>` | Created `Activity` record (`id, userId, groupId, activity: ActivityType, description, createdAt, user: { id, name }`) | `ActivityService.createActivity` (non-tx) & `ActivityService.broadcastActivity` (post-commit) called by:<br>• `GroupsCoreService`: `createGroup`, `updateGroup`<br>• `GroupsCycleService`: `startGroupCycle`<br>• `GroupsMembersService`: `joinGroup`, `removeMember`<br>• `GroupsTurnsService`: `selectSlot`, `sendAnnouncement`<br>• `InvitesService`: `acceptInvite`<br>• `PaymentsSubmissionService`: `submitPayment`, `verifyPayment`, `rejectPayment`<br>• `PaymentsPayoutService`: `disbursePayout`, `confirmPayoutReceipt` | `useGroupSocket` invalidates `[ACTIVITY_QUERY_KEY, groupId]`, `["groups"]`, `[PENDING_PAYMENTS]`, and `["nearest-due"]` (reconnect-only invalidation via `hasConnectedOnceRef`). |
| `notification.created` | `user_<userId>` | Created `Notification` record (`id, userId, groupId, notificationType: NotificationType, description, isRead, createdAt`) | `NotificationsService.createNotification` & `createNotificationsMany` (non-throwing `try/catch`) called by:<br>• `GroupsCycleService.startGroupCycle` (`ANNOUNCEMENT` to members)<br>• `InvitesService.createInvite` (`SYSTEM` to invitee)<br>• `PaymentsSubmissionService.submitPayment` (`PAYMENT` to organizer when payer != organizer)<br>• `PaymentsSubmissionService.verifyPayment` & `rejectPayment` (`PAYMENT` to payer)<br>• `PaymentsPayoutService.disbursePayout` (`PAYOUT` to non-organizer recipient)<br>• `PaymentsPayoutService.confirmPayoutReceipt` (`PAYOUT` to organizer/members, `ANNOUNCEMENT` on cycle close) | `useNotificationSocket` prepends/deduplicates `["notifications"]` cache and invalidates `["notifications"]`, `["pending-invites"]`, `["groups"]`, `[ACTIVITY_QUERY_KEY, notification.groupId]`, `[PENDING_PAYMENTS]`, and `["nearest-due"]`. |

### 3.4 Server-Side Room Eviction & Session Disconnect
- `WebsocketService.evictUserFromGroup(userId, groupId)`: calls `server?.in('user_' + userId).socketsLeave(groupId)`; invoked by `GroupsMembersService.removeMember`.
- `WebsocketService.disconnectUser(userId)`: calls `server?.in('user_' + userId).disconnectSockets(true)`; invoked by `AuthService.signOut` and `UsersService.changeUserPassword`.
- **Single Shared Client Connection:** `DashboardClientLayout` wraps authenticated dashboard pages with `SocketProvider` (`apps/web/src/shared/providers/SocketProvider.tsx`), sharing one authenticated Socket.IO connection across `useNotificationSocket` and `useGroupSocket`. Socket.IO on the API still uses the single-node in-memory adapter for MVP.

---

## 4. Client/Server Contract Alignment Summary

| Area | Client Source | Server Source | Verified Alignment / Discrepancy |
| --- | --- | --- | --- |
| Auth & Profile DTOs | `signin.types.ts`, `signup.types.ts`, `useProfileSettings.ts`, `usePaymentSettings.ts` | `AuthController`, `UsersController` | Aligned via `@siklo/shared-schemas` (`signupSchema` extends `signupBaseSchema` with client-only `confirmPassword`, stripped before `POST /users`). |
| Group Creation `cycleDuration` | `CreateGroupBasicsFields.tsx` (`1..10`) | `createGroupSchema` (`1..GROUP_RULE_LIMITS.maxCyclesPerGroup` = `10`) | Aligned (`1–10` cycles). |
| Group Creation `totalPayout` | `useCreateGroupController.ts` (derived preview only) | `GroupsController.createGroup` | Aligned: dead `totalPayout` form field and `create-group.validator.ts` wrapper were removed. |
| Proof & Avatar Payloads | `useReceiptImageUpload.ts` (`<= 5MB`, `<canvas>` EXIF strip), `AvatarUploader.tsx` (`<= 2_000_000` post-crop) | `optionalProofSchema` (`<= 7_000_000` chars), `safeAvatarUrlSchema` (`<= 2_000_000` chars), JPEG/PNG/WebP magic-byte check | Aligned across client and `@siklo/shared-schemas`. |
| WebSocket URL Env Var | `apps/web/src/shared/config/url.ts` (`NEXT_PUBLIC_WEBSOCKET_URL`) | `apps/web/Dockerfile`, `docker-compose.prod.yaml` | Aligned (`NEXT_PUBLIC_WEBSOCKET_URL` build arg passed through Docker Compose and Dockerfile). |
