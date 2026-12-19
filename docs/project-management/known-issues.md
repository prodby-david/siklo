# Known Issues & Gaps

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `README.md`, `.gitignore`, `.github/workflows/ci.yml`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `apps/api/Dockerfile`, `apps/web/Dockerfile`, `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/eslint.config.mjs`, `apps/api/prisma/schema.prisma`, `apps/api/src/**`, `apps/api/test/app.e2e-spec.ts`, `apps/web/package.json`, `apps/web/next.config.ts`, `apps/web/src/**`, `packages/shared-schemas/package.json`, `packages/shared-schemas/src/**` |
| **Related Docs** | [Documentation Hub](../README.md), [Realignment Backlog](./backlog.md), [Changelog](./changelog.md), [MVP Scope](../product/mvp-scope.md), [Security Architecture](../architecture/security.md), [Testing Strategy](../engineering/testing-strategy.md) |

This register consolidates all verified defects, incomplete scaffolds, security trade-offs, concurrency risks, CI/testing gaps, UI/design deviations, and documentation drift across the live Siklo monorepo (`ISS-001`–`ISS-018`).

> **Maturity & Scope Guardrail:** Intentional non-MVP boundaries — `PRO`/`PREMIUM` Coming Soon catalog (`SUBSCRIPTION_PLAN_CATALOG`), manual `/forgot-password` recovery via `support@siklo.ph`, cash-first group defaults, and the non-custodial `0%` platform cut lifecycle — are **not** defects and are excluded from this list. `ollama-ai-provider-v2` is also actively used in non-production (`AiService.getModel()` -> `qwen3:4b`) and is intentionally retained.

---

## Summary Cross-Reference Matrix

| Issue ID | Priority | Category | Summary | Status | Linked Backlog |
| --- | --- | --- | --- | --- | --- |
| `ISS-001` | P0 | Security / Rate Limiting | Rate limiter fails open on Redis outage; 30/34 routes unthrottled; AI limiter runs before plan gate | Resolved (`2026-12-15`) | [`BL-001`](./backlog.md) |
| `ISS-002` | P0 | Security / Headers & Cookies | Missing `CSP` header; Origin guard bypasses error envelope; prod cookies require TLS (`secure: true`) | Resolved (`2026-12-15`) | [`BL-002`](./backlog.md) |
| `ISS-003` | P0 | Security / Privacy & Auth | Email update lacks password/verification; `GET /groups` exposes `inviteCode`; partial account exposure | Resolved (`2026-12-15`) | [`BL-003`](./backlog.md) |
| `ISS-004` | P0 | Concurrency / Integrity | Cross-group join lacks `lockUserForUpdate`; `disbursePayout` & resubmission race gaps; slot compaction | Resolved (`2026-12-15`) | [`BL-004`](./backlog.md) |
| `ISS-005` | P0 | Schema / WebSocket Auth | Restrictive FKs (`14/15` lack `onDelete: Cascade`); WS `allowRequest` allows missing `Origin` | Resolved (`2026-12-15`) | [`BL-005`](./backlog.md) |
| `ISS-006` | P1 | Validation / Business Rules | `cycleDuration` Zod schema allows `52` vs `GROUP_RULE_LIMITS.maxCyclesPerGroup` (`10`) | Resolved (`2026-12-15`) | [`BL-006`](./backlog.md) |
| `ISS-007` | P1 | AI / Frontend Integration | AI `prepareGroupCreation` draft card links to blank `/group/create`; AI errors bubble as `500` | Resolved (`2026-12-15`) | [`BL-007`](./backlog.md) |
| `ISS-008` | P1 | Architecture / Media Scaffold | Empty `UploadsModule` & unused `S3Service` alongside `8mb` base64 JSON payloads (`5MB` vs `2M` char crop) | Resolved for MVP (`2026-12-15`; S3 deferred) | [`BL-008`](./backlog.md) |
| `ISS-009` | P1 | Frontend / Ledger UI | Misleading multi-cycle payout button copy; legacy `"PAID"` checks; unwired `onOpenPay`; organizer slot `403` | Resolved (`2026-12-15`) | [`BL-009`](./backlog.md) |
| `ISS-010` | P1 | Groups / Invites / Schedule | Delete-group & `isMembersFull` mismatches; missing sent/cancel invites; `"EXPIRED"` typo; `nearest-due` base amount | Resolved for MVP (`2026-12-15`) | [`BL-010`](./backlog.md) |
| `ISS-011` | P1 | Design System / UI Consistency | Missing `--color-warning-border` token; ignored `seed` avatar; non-Dialog modals; raw inputs; footer links | Resolved (`2026-12-15`) | [`BL-011`](./backlog.md) |
| `ISS-012` | P1 | Realtime / Frontend Client | Dual Socket.IO connections per group page; missing `leave-group`; `url.api` lacks localhost fallback | Resolved (`2026-12-15`) | [`BL-012`](./backlog.md) |
| `ISS-013` | P2 | Testing / CI Coverage | CI skips `test:e2e` & live DB/Redis checks; zero web/`shared-schemas` tests; `5/10` controllers untested | Resolved for API/Schemas (`2026-12-15`; Web UI runner deferred) | [`BL-013`](./backlog.md) |
| `ISS-014` | P2 | Infrastructure / Docker | Redis `8.4.6-alpine` vs `7-alpine` drift; missing `AWS_*` & `WEBSOCKET` pass-throughs; manual migrations | Resolved (`2026-12-15`) | [`BL-014`](./backlog.md) |
| `ISS-015` | P2 | Tooling / Type Safety | API `tsconfig.json` & `eslint.config.mjs` disable `strict` / `noImplicitAny` / `no-explicit-any` | Resolved (`2026-12-15`) | [`BL-015`](./backlog.md) |
| `ISS-016` | P3 | Documentation Drift | Root `README.md` cites `JWT_REFRESH_TOKEN`, `round`/`settings` modules, `pnpm 11.5.1`, old models/enums | Resolved (`2026-12-15`) | [`BL-016`](./backlog.md) |
| `ISS-017` | P3 | Repository Hygiene | `.gitignore` ignores `docs` directory at repository root | Resolved (`2026-12-15`) | [`BL-017`](./backlog.md) |
| `ISS-018` | P3 | Cleanup / Dead Exports | Orphaned schemas (`requestAdvancePayoutSchema`, `updateMemberPaymentPreferenceSchema`, etc.) & API-local DTOs | Resolved (`2026-12-15`–`2026-12-16`) | [`BL-018`](./backlog.md) |
| `ISS-019` | P1 | Logic / Plan Limits | Participating `createGroup` skipped `GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser` (`3`) check | Resolved (`2026-12-19`) | [`BL-019`](./backlog.md) |
| `ISS-020` | P3 | Validation / Consistency | `contactNumber` used `/^\d{11}$/` instead of PH mobile `/^09\d{9}$/` matching e-wallet validation | Resolved (`2026-12-19`) | [`BL-020`](./backlog.md) |

---

## P0 — Security, Concurrency & Data Integrity Issues

### ISS-001 — Rate Limiter Fails Open on Redis Outage & Leaves 30/34 Routes Unthrottled
- **Severity:** High
- **Category:** Security / Rate Limiting
- **Location:** `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts` (`consumeLimiter`, `checkLoginAllowed`, lines `64-108`), `apps/api/src/modules/ai/ai.controller.ts` (`chatAI`, lines `22-26`)
- **Evidence:** Both `consumeLimiter` and `checkLoginAllowed` catch non-`TooManyRequestsException` errors (e.g., Redis unavailable), emit a warning log, and return normally. Only 4 endpoints (`POST /auth/signin`, `POST /users`, `PATCH /users/me/password`, `POST /chat`) call `RateLimitService`; 30 of 34 active routes (including group creation, invite sending, payment submission, payout disbursement, and profile updates) have no rate limiting. Furthermore, `AiController.chatAI` calls `consumeAiChatAttempt(userId)` before `AiService.handleMessage` checks `SubscriptionPlan.PREMIUM`.
- **Impact:** A Redis failure silently disables brute-force and abuse throttling across auth and AI routes; non-Premium callers can exhaust Redis AI chat points before receiving `403 Forbidden`.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-001`

### ISS-002 — Missing CSP Header, Bare 403 Origin Error Bypass, & Prod Cookie TLS Requirement
- **Severity:** High
- **Category:** Security / HTTP Headers & Sessions
- **Location:** `apps/api/src/main.ts` (`configureApp`, lines `49-91`), `apps/web/next.config.ts` (lines `3-8`), `apps/api/src/modules/auth/auth.constants.ts` (lines `5-13`), `apps/api/src/modules/token/token.module.ts` (line `14`), `docker-compose.prod.yaml` (lines `35-78`)
- **Evidence:** Neither `configureApp` nor `nextConfig` configures a `Content-Security-Policy` header (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and production `Strict-Transport-Security` are set). Express unsafe-method Origin middleware (`main.ts` line `86`) returns bare `{ message: 'Request origin is not allowed' }`, bypassing `HttpExceptionFilter`'s standardized JSON envelope. `getAccessTokenCookieOptions` sets `secure: true` and `sameSite: 'none'` when `NODE_ENV === 'production'`, while `docker-compose.prod.yaml` exposes plain HTTP ports (`3000`/`3001`) without a TLS reverse proxy. Sessions use a single 24h (`expiresIn: '1d'`) HS256 JWT without refresh rotation or per-device session tracking.
- **Impact:** Self-hosted HTTP deployments under `docker-compose.prod.yaml` cannot store `access_token` cookies in browsers; Origin rejections omit `requestId`/`code` metadata; defense-in-depth XSS mitigation (`CSP`) is absent.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-002`

### ISS-003 — Profile Email Changes Skip Password/Verification & Group Endpoints Leak Invite Codes / Contact Info
- **Severity:** High
- **Category:** Security / Privacy & Access Control
- **Location:** `apps/api/src/modules/users/users.service.ts` (`updateUserProfile`, lines `71-77`), `apps/api/src/modules/groups/groups.repository.ts` (`getUserGroup`, lines `25-83`; `getGroupById`, lines `85-128`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`getGroupById`, lines `236-252`)
- **Evidence:** `PATCH /users/me/profile` updates `User.email` without requiring `currentPassword`, verifying email ownership, or incrementing `sessionVersion`. `GET /groups` (`getUserGroup`) returns full scalar fields on `Group` — including `inviteCode` — to non-organizer members on pending groups. `GET /groups/:id` strips `member.user.paymentAccounts` for non-organizers, but still exposes `Membership.paymentAccountDetails` and `organizer.contactNumber` to all group members.
- **Impact:** Compromised active sessions can silently reassign account email without re-authentication; non-organizer members can extract pending group invite codes via API responses.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-003`

### ISS-004 — Cross-Group Join Concurrency Race, Pre-Transaction Payout Check, & Sparse Slot Compaction
- **Severity:** High
- **Category:** Concurrency / Data Integrity
- **Location:** `apps/api/src/modules/groups/services/groups-members.service.ts` (`addMemberToGroupInTx`, lines `24-73`), `apps/api/src/modules/payments/services/payments-payout.service.ts` (`disbursePayout`, lines `70-74`), `apps/api/src/modules/payments/services/payments-submission.service.ts` (`submitPayment`, lines `189-205`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`startGroupCycle`, lines `298-326`)
- **Evidence:** `addMemberToGroupInTx` checks `GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser` (`3`) under `lockGroupForUpdate`, without `lockUserForUpdate(tx, userId)` — concurrent joins to two different groups by the same user are not serialized. `disbursePayout` executes `findCurrentRoundByGroupId` before entering `this.prisma.$transaction`. On resubmission, `submitPayment` calls `updatePaymentRecord` by `id` without asserting `status: PaymentStatus.REJECTED` in the SQL `WHERE` clause. When `startGroupCycle` runs on a `FREECHOOSING` group with sparse slot selections (e.g., slots `1, 3, 5`), `memberships.map((_, i) => i + 1)` compacts positions to `1..N`, altering claimed turn numbers.
- **Impact:** Parallel join requests can exceed the 3-group user limit; concurrent payment resubmission/processing lacks atomic state-predicate protection; `FREECHOOSING` members can lose chosen positions upon cycle start if the group is not filled contiguously.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-004`

### ISS-005 — Restrictive `onDelete` Foreign Keys & WebSocket `allowRequest` Missing-Origin Gap
- **Severity:** Medium
- **Category:** Database Schema / WebSocket Security
- **Location:** `apps/api/prisma/schema.prisma` (lines `54-183`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`deleteGroup`, lines `429-446`), `apps/api/src/modules/websocket/websocket.gateway.ts` (lines `40-78`)
- **Evidence:** Only `Invite.group` (`schema.prisma` line `176`) defines `onDelete: Cascade`; all 14 other foreign keys default to restrictive behavior, requiring manual ordered `deleteMany` calls inside `deleteGroup` and preventing direct `User` deletion. In `WebsocketGateway`, `allowRequest` checks `if (allowedOrigin && origin && origin !== allowedOrigin)`, permitting non-browser WebSocket handshakes that omit an `Origin` header and comparing raw origins without `normalizeOrigin`. Socket.IO also relies on the single-node in-memory adapter without `@socket.io/redis-adapter`.
- **Impact:** Future deletion paths risk foreign-key failures or orphaned rows; WebSocket connections from clients omitting `Origin` pass handshake origin checks (still gated by `access_token` JWT + `sessionVersion`); horizontal API scaling would break room broadcasts.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-005`

---

## P1 — Functional Bugs & Incomplete Scaffolds

### ISS-006 — `cycleDuration` Schema Cap (`52`) Contradicts `GROUP_RULE_LIMITS.maxCyclesPerGroup` (`10`)
- **Severity:** Medium
- **Category:** Validation / Business Rules
- **Location:** `packages/shared-schemas/src/groups/create-group.schema.ts` (`createGroupBaseSchema.cycleDuration`, lines `22-26`), `packages/shared-schemas/src/constants/subscription-plan.constants.ts` (`GROUP_RULE_LIMITS.maxCyclesPerGroup`, line `26`), `apps/api/src/modules/groups/services/groups-core.service.ts` (line `139`), `apps/web/src/features/groups/components/forms/CreateGroupBasicsFields.tsx` (lines `107-124`), `apps/web/src/features/pricing/constants/pricing.constants.ts` (lines `39`, `205`)
- **Evidence:** `createGroupBaseSchema` sets `.max(52)` on `cycleDuration` and `GroupsCoreService.createGroup` performs no cap check against `GROUP_RULE_LIMITS.maxCyclesPerGroup` (`10`), while the UI input and marketing copy enforce `1–10` cycles.
- **Impact:** Direct `POST /groups` requests can create groups with up to 52 rotation cycles, bypassing the documented product limit.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-006`

### ISS-007 — AI Chat Prepared Draft Link Opens Blank `/group/create` & Provider Errors Bubble as `500`
- **Severity:** Medium
- **Category:** AI Assistant / Frontend Integration
- **Location:** `apps/web/src/features/chat/ui/ChatUI.tsx` (lines `207-239`), `apps/web/src/features/groups/hooks/useCreateGroupController.ts` (lines `35-51`), `apps/api/src/modules/ai/ai.service.ts` (`handleMessage`, lines `51-57`)
- **Evidence:** `ChatUI` renders `<Link href="/group/create">Review & Create Group</Link>` on `message.groupDraft` cards without serializing draft fields via query parameters or shared state, and `useCreateGroupController` initializes blank `defaultValues`. On the backend, `AiService.handleMessage` does not catch provider/network failures from `generateText` (Ollama offline in dev or Gemini errors in prod), letting `HttpExceptionFilter` emit `500 INTERNAL_ERROR`.
- **Impact:** Users must manually re-enter AI-drafted group settings; local or upstream AI outage surfaces an opaque internal server error.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-007`

### ISS-008 — Empty `UploadsModule` / Unused `S3Service` Scaffold Alongside 8 MB Base64 JSON Uploads
- **Severity:** Medium
- **Category:** Architecture / Media Storage
- **Location:** `apps/api/src/modules/uploads/` (`uploads.controller.ts` lines `1-7`, `uploads.service.ts` lines `1-4`, `dto/presign-upload.dto.ts` lines `3-17`), `apps/api/src/infrastructure/s3/s3.service.ts` (lines `13-98`), `apps/api/src/main.ts` (`LARGE_BODY_ROUTES`, lines `15-21`), `packages/shared-schemas/src/common/identifier.schema.ts` (lines `5-31`), `apps/web/src/features/settings/components/AvatarUploader.tsx` (line `36`)
- **Evidence:** `UploadsController` has 0 HTTP routes, `UploadsService` is empty, `presignUploadSchema` has no controller caller, and `S3Service` (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) has 0 runtime callers. All avatars (`safeAvatarUrlSchema` max `2_000_000` chars) and receipt/rejection proofs (`optionalProofSchema` max `7_000_000` chars) are uploaded as base64 data URLs via `8mb` JSON bodies and stored as `TEXT` in PostgreSQL without magic-byte verification or EXIF stripping. `RASTER_DATA_URL_REGEX` rejects `https://` S3 URLs, and `AvatarUploader` accepts raw files up to `5MB` before canvas cropping against the `2_000_000` character schema limit.
- **Impact:** Base64 media inflates PostgreSQL storage and API memory; S3 infrastructure sits inactive in the bundle while blocking URL-based storage until `identifier.schema.ts` and `UploadsModule` are completed.
- **Status:** Resolved for MVP (`2026-12-15`; S3 presigned upload rollout deferred Post-MVP — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-008`

### ISS-009 — Misleading Final-Payout Button Copy, Legacy `"PAID"` Status Checks, Unwired `onOpenPay`, & Organizer Slot `403`
- **Severity:** Medium
- **Category:** Frontend / Group & Payout UX
- **Location:** `apps/web/src/features/groups/components/details/showcase/actions/DisbursePayoutAction.tsx` (lines `34-36`), `apps/web/src/features/groups/hooks/useGroupTurnShowcaseController.ts` (lines `94-108`), `apps/web/src/features/groups/utils/groupTurnCalculator.ts` (line `69`), `apps/web/src/features/groups/components/details/showcase/TurnQueue.tsx` (lines `57-60`), `apps/web/src/features/groups/components/details/showcase/GroupCycleActionBanner.tsx` (lines `20`, `111`), `apps/web/src/features/groups/ui/GroupDetailsUI.tsx` (lines `131-145`), `apps/web/src/features/groups/components/details/showcase/TurnActionPanel.tsx` (lines `94-110`), `apps/api/src/modules/groups/services/groups-turns.service.ts` (lines `50-54`)
- **Evidence:**
  1. `DisbursePayoutAction` displays `"Release Final Payout & Complete Group"` whenever `selectedTurn === (group.activeMemberCount ?? group.maxMembers)`, even when `cycleDuration > 1` (more cycles remain) and before Stage 4 (`RoundStatus.RECEIVED`) actually completes the round.
  2. `useGroupTurnShowcaseController`, `groupTurnCalculator`, and `TurnQueue` still compare `round.status === "PAID"` even though migration `20260826090000` replaced `RoundStatus.PAID` with `DISBURSED` and `RECEIVED`.
  3. `GroupCycleActionBanner` implements an `onOpenPay` CTA button that `GroupDetailsUI` never passes.
  4. `TurnActionPanel` renders `"Select Slot #N"` for non-participating organizers on unstarted `FREECHOOSING` groups; clicking it triggers `403 Forbidden` from `GroupsTurnsService.selectSlot`.
- **Impact:** Organizers receive misleading completion messaging in multi-cycle groups and a broken slot-claim CTA when managing as a non-participating facilitator.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-009`

### ISS-010 — Delete-Group & Invite Surface Mismatches, `FREECHOOSING` Join Flow, `nearest-due` Math, & Unemitted Event Types
- **Severity:** Medium
- **Category:** Groups / Invites / Payments Schedule
- **Location:** `apps/web/src/features/groups/components/details/GroupInfoCard.tsx` (line `38`), `apps/web/src/features/groups/components/details/elements/GroupInfoOrganizerSection.tsx` (line `57`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`deleteGroup` lines `402-452`), `apps/web/src/features/groups/hooks/useGroupPageController.ts` (line `46`), `apps/api/src/modules/invites/invites.controller.ts` (lines `20-57`), `apps/web/src/features/invite/types/invite.types.ts` (line `9`), `apps/web/src/features/invite/constants/invite.constants.ts` (lines `32-36`), `apps/web/src/features/groups/hooks/useInviteCode.ts` (lines `72-74`), `apps/api/src/modules/payments/services/payments-schedule.service.ts` (line `91`), `apps/api/prisma/schema.prisma` (`ActivityType` lines `194`, `199`; `NotificationType` line `246`), `apps/web/src/features/groups/constants/activity.constants.ts`, `apps/web/src/features/notifications/utils/notification.mapper.ts`
- **Evidence:**
  1. `GroupInfoCard` hides `DeleteGroupDialog` whenever `membershipsCount > 1`, whereas backend `deleteGroup` permits deleting any unstarted group regardless of member count.
  2. `useGroupPageController` names the `>= 3` minimum-members start-cycle threshold `isMembersFull`.
  3. `InvitesController` has no sent-invites listing or cancel endpoint (`InviteStatus.CANCELLED` is only written by `removeMember`); `startGroupCycle` leaves `PENDING` invites untouched; `invite.types.ts` & `invite.constants.ts` define `"EXPIRED"` instead of canonical `"CANCELLED"`.
  4. `useInviteCode` calls `handleJoin(data.inviteCode)` without `position` on `FREECHOOSING` invite-code joins (forcing post-join slot selection on `/group/[groupId]`).
  5. `PaymentsScheduleService.computeNextUnpaidContribution` (`GET /payments/nearest-due`) returns base `contributionAmount` without accrued late penalty or pending one-time organizer fee.
  6. `ActivityType.PAYMENT_OVERDUE`, `ActivityType.PENALTY_APPLIED`, and `NotificationType.REMINDER` have frontend icon/title mappers with zero backend emitters or scheduled jobs.
- **Impact:** Organizers cannot delete multi-member unstarted groups from UI or revoke sent invites; `nearest-due` under-reports overdue/fee totals on the dashboard.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-010`

### ISS-011 — Design Token Gaps, Non-Dialog Modals, Ignored Avatar Seed, Raw Inputs, & Navigation Inconsistencies
- **Severity:** Low
- **Category:** Design System / UI Consistency
- **Location:** `apps/web/src/features/groups/components/details/DigitalPayoutNoticeBanner.tsx` (line `26`), `apps/web/src/features/payments/components/elements/PayoutRecipientAccounts.tsx` (lines `102`, `126`), `apps/web/src/app/globals.css` (lines `27-28`, `180-181`), `apps/web/src/shared/components/avatar/UserAvatar.tsx` (lines `10-17`), `apps/web/src/shared/types/avatar.types.ts` (line `11`), `apps/web/src/features/groups/components/details/GroupAnnouncementDialog.tsx` (line `34`), `apps/web/src/features/settings/components/AvatarCropModal.tsx` (line `54`), `apps/web/src/features/groups/components/forms/EditGroupBasicsFields.tsx` (lines `27-132`), `apps/web/src/features/payments/components/modals/PaymentSubmissionModal.tsx` (lines `140-149`), `PaymentRejectionReasonModal.tsx` (lines `112-120`), `DisbursePayoutModal.tsx` (lines `206-218`), `ConfirmPayoutReceiptModal.tsx` (lines `122-126`), `apps/web/src/features/invite/components/OrganizerInviteSection.tsx` (lines `80-95`), `apps/web/src/features/dashboard/components/sidebar/SidebarContext.tsx` (lines `8-29`), `apps/web/src/shared/components/footer/footer.constants.ts` (lines `24-28`), `apps/web/src/features/groups/hooks/useCreateGroupController.ts` (line `40`), `apps/web/src/features/groups/ui/CreateGroupUI.tsx` (line `33`), `apps/web/src/features/groups/hooks/useCreateGroupFormFields.ts` (line `32`)
- **Evidence:** `DigitalPayoutNoticeBanner` and `PayoutRecipientAccounts` use `border-warning-border` which is undefined in `globals.css`; `UserAvatar` ignores `seed` passed from 8 call sites and renders static `DefaultAvatarArt`; `GroupAnnouncementDialog` and `AvatarCropModal` render custom `fixed inset-0` overlays instead of `@base-ui/react` `Dialog`; 6 forms (including `OrganizerInviteSection`) use raw `<input>`/`<textarea>` instead of `FormFieldShell` (and `EditGroupBasicsFields` clamps cleared `maxMembers` immediately to `3`); desktop `DashboardSidebar` is fixed `w-64` leaving `SidebarContext` collapse controls mobile-only; `Footer` links directly to `(protected)` routes (`/dashboard`, `/group`, `/group/create`); `useCreateGroupController` defaults `payoutSequence` to `"MANUAL"` while `CreateGroupUI` and `useCreateGroupFormFields` fall back to `"RANDOM"`.
- **Impact:** Warning banner borders fall back to browser defaults; custom overlays lack Escape/focus-trap accessibility; form ergonomics and avatar visuals vary across screens.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-011`

### ISS-012 — Dual Socket.IO Connections on Group Pages & Missing `leave-group` / `url.api` Fallback
- **Severity:** Medium
- **Category:** Realtime / Frontend Client
- **Location:** `apps/web/src/features/dashboard/layout/DashboardClientLayout.tsx` (line `38`), `apps/web/src/features/groups/hooks/useGroupPageController.ts` (line `32`), `apps/web/src/features/groups/hooks/useGroupSocket.ts` (lines `17-48`), `apps/web/src/shared/config/url.ts` (lines `1-7`), `apps/web/src/shared/lib/axios.ts` (line `5`)
- **Evidence:** `DashboardClientLayout` opens a Socket.IO connection via `useNotificationSocket`, and `/group/[groupId]` opens a second independent connection via `useGroupSocket` (`useGroupSocket` also never emits `leave-group` on unmount, relying solely on `socket.disconnect()`). Meanwhile, `url.api` in `url.ts` omits the `"http://localhost:3001"` fallback defined in `axios.ts`.
- **Impact:** Doubled WebSocket connections per active group viewer and inconsistent env fallback behavior in `url.ts`.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-012`

---

## P2 — Test, CI & Infrastructure Hardening

### ISS-013 — CI Skips E2E & Live Service Verification; Zero Web/`shared-schemas` Tests & Untested Controllers
- **Severity:** High
- **Category:** Testing / CI Coverage
- **Location:** `.github/workflows/ci.yml` (lines `29-48`), `apps/api/test/app.e2e-spec.ts` (lines `47-83`), `apps/api/package.json` (`jest.collectCoverageFrom`, lines `106-109`), `apps/web/package.json` (lines `5-10`), `packages/shared-schemas/package.json` (lines `14-16`), `apps/api/src/modules/`
- **Evidence:** `.github/workflows/ci.yml` skips `pnpm --filter api test:e2e` (`1/1` suite, `9/9` mocked tests passing locally), runs no live PostgreSQL/Redis containers (leaving `20261214000000` `CHECK` constraints, `FOR UPDATE` row locks, and real `RateLimiterRedis` unverified in CI), and runs zero frontend or `packages/shared-schemas` unit tests (neither package defines a `test` script). Within `apps/api`, `5/10` controllers (`Auth`, `Users`, `Groups`, `Payments`, `Invites`) have no unit specs, `3/10` (`Activity`, `Notifications`, `Uploads`) assert only `toBeDefined()`, and `collectCoverageFrom` includes `src/generated/**` and `*.module.ts` without coverage thresholds.
- **Impact:** Frontend UI regressions, shared Zod refinement regressions, controller routing/guard errors, and real PostgreSQL constraint bugs can merge undetected.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-013`

### ISS-014 — Docker Compose Drift, Missing `AWS_*`/`WEBSOCKET` Env Pass-Throughs, & Manual Migration Execution
- **Severity:** Medium
- **Category:** Infrastructure / Docker
- **Location:** `docker-compose.yaml` (line `18`), `docker-compose.prod.yaml` (lines `20`, `35-43`, `64-70`), `apps/api/Dockerfile` (lines `20-21`, `36`), `apps/web/Dockerfile` (lines `5-9`), `apps/api/src/configs/env.schema.ts` (lines `21-24`)
- **Evidence:** `docker-compose.yaml` runs `redis:8.4.6-alpine` whereas `docker-compose.prod.yaml` runs `redis:7-alpine`. `docker-compose.prod.yaml` omits `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, and `AWS_S3_BUCKET` env vars for `api` and `NEXT_PUBLIC_WEBSOCKET_URL` build arg for `web`. `apps/api/Dockerfile` relies on a manual fallback copy of `packages/shared-schemas/dist` after `pnpm deploy --prod` and does not run `prisma migrate deploy` automatically.
- **Impact:** Environment parity drift between local dev and production Docker stacks, plus undocumented manual migration and S3/WS env configuration steps.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-014`

### ISS-015 — API TypeScript & ESLint Strictness Divergence Across Monorepo
- **Severity:** Low
- **Category:** Tooling / Type Safety
- **Location:** `apps/api/tsconfig.json` (lines `25-27`), `apps/api/eslint.config.mjs` (line `23`), `apps/web/tsconfig.json` (line `7`), `packages/shared-schemas/tsconfig.json` (line `9`)
- **Evidence:** `apps/api/tsconfig.json` keeps `noImplicitAny: false`, `strictBindCallApply: false`, and `noFallthroughCasesInSwitch: false`, and `apps/api/eslint.config.mjs` sets `@typescript-eslint/no-explicit-any: 'off'`, unlike `strict: true` enforced in `apps/web` and `packages/shared-schemas`.
- **Impact:** Implicit `any` and switch fallthrough defects can bypass backend compile/lint checks.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-015`

---

## P3 — Documentation & Dependency Cleanup

### ISS-016 — Root `README.md` Contains Severe Stale Technical Claims
- **Severity:** Medium
- **Category:** Documentation Drift
- **Location:** `README.md` (lines `88`, `110`, `151-162`, `211-212`, `225-227`, `275`)
- **Evidence:** `README.md` documents removed/non-existent `round` and `settings` API modules, obsolete `pnpm 11.5.1` (actual `pnpm@12.4.2` in `package.json`), non-existent `JWT_REFRESH_TOKEN` while omitting `DIRECT_URL`, `FRONTEND_URL`, `REDIS_URL`, `PORT`, `GOOGLE_GENERATIVE_AI_API_KEY`, and `AWS_*`, lists only 5 Prisma models and stale `RoundStatus.PAID`, claims `docker-compose up --build` runs the web app, and references `main` instead of `master`.
- **Impact:** Onboarding contributors or automation reading `README.md` encounter invalid setup and architecture instructions.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-016`

### ISS-017 — `.gitignore` Ignores `docs` Directory at Repository Root
- **Severity:** High
- **Category:** Repository Hygiene
- **Location:** `.gitignore` (line `19`)
- **Evidence:** `.gitignore` contains `docs` on line 19 (added in commit `f039f54`).
- **Impact:** All 19 files created under `docs/` during Project Realignment remain untracked by Git until line 19 is removed by the repository owner.
- **Status:** Resolved (`2026-12-15` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-017`

### ISS-018 — Orphaned Shared Schema Exports & API-Local Request Schemas
- **Severity:** Low
- **Category:** Shared Contracts / Cleanup
- **Location:** `packages/shared-schemas/src/groups/payout.schema.ts` (`requestAdvancePayoutSchema`, lines `9-23`, `57-59`), `packages/shared-schemas/src/groups/payment.schema.ts` (`updateMemberPaymentPreferenceSchema`, lines `52-59`; `includeOrganizerFee`, line `26`), `packages/shared-schemas/src/users/invite-user.schema.ts` (`acceptInviteSchema`, lines `25-29`), `packages/shared-schemas/src/notifications/create-notification.schema.ts` (`markNotificationReadSchema`, lines `25-31`), `packages/shared-schemas/src/index.ts` (lines `49`, `52`), `apps/api/prisma/schema.prisma` (`Membership.preferredPaymentMethod`/`paymentAccountDetails`, lines `94-95`), `apps/api/src/modules/ai/schema/chat-message.schema.ts` (lines `3-26`), `apps/api/src/modules/uploads/dto/presign-upload.dto.ts` (lines `3-17`)
- **Evidence:** `requestAdvancePayoutSchema`, `updateMemberPaymentPreferenceSchema`, `acceptInviteSchema.position`, `markNotificationReadSchema`, `submitPaymentBaseSchema.includeOrganizerFee`, and `Membership` payment preference columns have no active API endpoints/handlers (`requestAdvancePayout.ts` was deleted in the realignment working tree). Conversely, `chatRequestSchema` and `presignUploadSchema` live inside `apps/api` instead of `@siklo/shared-schemas`.
- **Impact:** Dead shared exports obscure the live API contract, while API-local request schemas duplicate schema ownership outside `@siklo/shared-schemas`.
- **Status:** Resolved (`2026-12-15`–`2026-12-16` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-018`

### ISS-019 — Participating `createGroup` Skipped `maxActiveJoinedGroupsPerUser` (`3`) Check
- **Severity:** Medium
- **Category:** Logic / Group Limits
- **Location:** `apps/api/src/modules/groups/services/groups-core.service.ts` (`createGroup`)
- **Resolution:** Reused `GroupsRepository.findUserMembershipsForGroupLimit` inside `lockUserForUpdate` when `isOrganizerParticipating === true`, throwing `ConflictException` (`409`) at `>= 3` active joined groups while keeping completed and manager-only groups exempt.
- **Status:** Resolved (`2026-12-19` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-019`

### ISS-020 — `contactNumber` Regex Accepted Non-`09` 11-Digit Values
- **Severity:** Low
- **Category:** Validation / Consistency
- **Location:** `packages/shared-schemas/src/auth/signup.schema.ts` (`signupBaseSchema.contactNumber`)
- **Resolution:** Tightened regex to `/^09\d{9}$/` (trimmed) with matching message and unit test coverage in `packages/shared-schemas/test/schemas.test.mjs`.
- **Status:** Resolved (`2026-12-19` — see [Changelog](./changelog.md))
- **Linked Backlog:** `BL-020`
