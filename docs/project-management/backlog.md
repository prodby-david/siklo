# Project Realignment Backlog

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/src/**`, `apps/api/prisma/schema.prisma`, `apps/api/test/app.e2e-spec.ts`, `apps/web/src/**`, `packages/shared-schemas/src/**`, `.github/workflows/ci.yml`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `README.md`, `.gitignore` |
| **Related Docs** | [Documentation Hub](../README.md), [Known Issues & Gaps](./known-issues.md), [Changelog](./changelog.md), [MVP Scope](../product/mvp-scope.md), [Testing Strategy](../engineering/testing-strategy.md), [Security Architecture](../architecture/security.md) |

Prioritized stabilization and cleanup backlog derived 1-to-1 from [`ISS-001`–`ISS-020`](./known-issues.md) plus explicitly deferred Post-MVP guardrails (`BL-POST-001`–`BL-POST-005`). All stabilization backlog items `BL-001` through `BL-020` are **Resolved / Completed** (`2026-12-15`–`2026-12-19`) except explicitly deferred Post-MVP items (parked S3 presigned upload rollout, sent-invite cancel UI, Docker parity, and frontend Vitest/Playwright setup).

> **Anti-Feature-Creep Policy:** Do **not** begin work on `BL-POST-*` items (paid `PRO`/`PREMIUM` checkout, automated password-reset emails, exportable cycle reports, or commercial AI launch) until all MVP stabilization exit criteria (Section 6) in [MVP Scope](../product/mvp-scope.md) pass verification.

---

## P0: Blockers / Security / Data Integrity

### BL-001 — Harden Redis Rate Limiter Outage Policy & Throttling Coverage
- **Linked Issue:** `ISS-001` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Decide between in-memory `RateLimiterMemory` fallback vs fail-closed behavior in `RateLimitService` (`apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`) during Redis outages; extend rate limiting to remaining mutation routes (`POST /groups`, `POST /groups/memberships`, `POST /invites`, `POST /payments`, `POST /payments/disbursements`, `PATCH /users/me/profile`); validate `SubscriptionPlan.PREMIUM` before consuming `rl:ai:chat` quota in `AiController.chatAI`.
- **Acceptance Criteria:** Simulated Redis downtime no longer leaves auth/user mutation routes unthrottled; non-Premium callers hitting `/chat` receive `403 Forbidden` without consuming AI rate-limit points.

### BL-002 — Add CSP Strategy, Standardize Origin 403 Envelope, & Verify Prod TLS Cookies
- **Linked Issue:** `ISS-002` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Define and configure `Content-Security-Policy` headers (`apps/api/src/main.ts` / `apps/web/next.config.ts`); emit standardized `HttpExceptionFilter`-compatible JSON (`statusCode`, `code`, `message`, `path`, `timestamp`, `requestId`) from Express unsafe-method Origin middleware; document and test TLS termination requirements for `getAccessTokenCookieOptions` (`secure: true`, `sameSite: 'none'`) in `docker-compose.prod.yaml` deployments; decide token rotation/session tracking roadmap (`[TBD — Owner Decision Required]`).
- **Acceptance Criteria:** Origin rejections include `requestId` and `code`; production deployment guide specifies HTTPS termination required for cookie auth; CSP policy is verified without breaking Next.js assets or Socket.IO.

### BL-003 — Require Re-Authentication for Email Updates & Scope Group Secret Fields
- **Linked Issue:** `ISS-003` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Require `currentPassword` verification (and `sessionVersion` rotation or verification workflow) when changing `User.email` via `PATCH /users/me/profile` (`UsersService.updateUserProfile`); strip `Group.inviteCode` from `GET /groups` responses for non-organizers and audit `Membership.paymentAccountDetails` / `organizer.contactNumber` visibility in `GET /groups/:id` (`GroupsRepository` / `GroupsCoreService`).
- **Acceptance Criteria:** Non-organizer API payloads omit `inviteCode`; changing account email without password confirmation is rejected with `401`/`403`.

### BL-004 — Serialize Cross-Group Joins & Harden Payment/Slot State Transitions
- **Linked Issue:** `ISS-004` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Acquire `lockUserForUpdate(tx, userId)` inside `GroupsMembersService.addMemberToGroupInTx` before checking `maxActiveJoinedGroupsPerUser`; move `findCurrentRoundByGroupId` inside `$transaction` in `PaymentsPayoutService.disbursePayout`; enforce `status: PaymentStatus.REJECTED` predicate on payment resubmission updates in `PaymentsSubmissionService.submitPayment`; fix `GroupsCoreService.startGroupCycle` slot handling so sparse `FREECHOOSING` positions are validated or preserved consistently without silent slot shifting.
- **Acceptance Criteria:** Concurrent cross-group join unit/integration tests enforce the `3`-group cap atomically; `REJECTED` resubmissions cannot overwrite concurrent status updates; sparse `FREECHOOSING` cycle-start behavior is deterministic and documented.

### BL-005 — Audit Prisma `onDelete` Actions & Harden WebSocket Origin/Scaling Policy
- **Linked Issue:** `ISS-005` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Document and align foreign-key `onDelete` rules across `apps/api/prisma/schema.prisma` (`Group` and `User` relations) so deletion guarantees do not rely solely on manual `deleteMany` order; update `WebsocketGateway` (`allowRequest`) to use `normalizeOrigin` and require valid `Origin` headers on browser handshakes; define horizontal scaling trigger for `@socket.io/redis-adapter`.
- **Acceptance Criteria:** Schema referential policy is verified via migration/tests; WebSocket connections with mismatched or disallowed origins are rejected cleanly in `websocket.gateway.spec.ts`.

---

## P1: Functional Bugs & Incomplete Scaffolds

### BL-006 — Enforce `GROUP_RULE_LIMITS.maxCyclesPerGroup` (`10`) in Shared Schema & API
- **Linked Issue:** `ISS-006` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Replace `.max(52)` with `.max(GROUP_RULE_LIMITS.maxCyclesPerGroup)` (`10`) in `packages/shared-schemas/src/groups/create-group.schema.ts`, rebuild `@siklo/shared-schemas`, and verify API `POST /groups` rejection parity with `CreateGroupBasicsFields.tsx` and `PRICING_PLANS`.
- **Acceptance Criteria:** `POST /groups` rejects `cycleDuration > 10` with `400 Bad Request`; `pnpm shared:build` and API tests pass.

### BL-007 — Pre-Fill `/group/create` From AI Copilot Drafts & Catch Provider Failures
- **Linked Issue:** `ISS-007` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Pass `message.groupDraft` from `apps/web/src/features/chat/ui/ChatUI.tsx` to `useCreateGroupController.ts` (validated draft handoff preserving cash-first defaults when payment accounts are unconfigured); catch upstream Ollama/Gemini errors in `AiService.handleMessage` and throw `ServiceUnavailableException` (`503`) with actionable messaging.
- **Acceptance Criteria:** Clicking `Review & Create Group` populates `/group/create` form fields from the AI draft; AI provider downtime returns a structured `503` error instead of `500`.

### BL-008 — Decide & Execute S3 Presigned Upload Migration vs Base64 MVP Stabilization
- **Linked Issue:** `ISS-008` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Owner decision required: either complete `UploadsModule` (`UploadsController`, `UploadsService`, `S3Service`, `presignUploadSchema`), extend `identifier.schema.ts` to accept validated S3 object URLs, and migrate frontend uploaders off base64 (`8mb` `LARGE_BODY_ROUTES`), **or** align `AvatarUploader.tsx` file limit (`5MB`) with `safeAvatarUrlSchema` (`2_000_000` chars), add server-side magic-byte checks, and quarantine the empty `uploads` scaffold until Post-MVP.
- **Acceptance Criteria:** No mismatch between client upload limits and Zod limits; `UploadsModule` either serves verified presigned endpoints or is cleanly documented/excluded from runtime routes.

### BL-009 — Fix Multi-Cycle Payout Copy, Legacy `"PAID"` Checks, `onOpenPay`, & Non-Participating Organizer Slot UI
- **Linked Issue:** `ISS-009` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:**
  1. Update `DisbursePayoutAction.tsx` (`L34-L36`) to check `currentCycle === (group.cycleDuration || 1)` and avoid claiming `"Complete Group"` prior to Stage 4 beneficiary receipt confirmation.
  2. Remove stale `"PAID"` checks in `useGroupTurnShowcaseController.ts`, `groupTurnCalculator.ts`, and `TurnQueue.tsx` (use canonical `RoundStatus.RECEIVED` / `DISBURSED`).
  3. Wire `onOpenPay` from `GroupDetailsUI.tsx` into `GroupCycleActionBanner.tsx` (or remove the dead CTA prop).
  4. Hide `"Select Slot #N"` in `TurnActionPanel.tsx` when `!group.isOrganizerParticipating && isOrganizer`.
- **Acceptance Criteria:** Multi-cycle groups display accurate next-cycle/next-turn disbursement labels; non-participating organizers see waiting copy instead of a `403`-triggering button.

### BL-010 — Align Group Delete Visibility, Invite Lifecycle, Join Slot, `nearest-due`, & Dead Event Mappers
- **Linked Issue:** `ISS-010` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:**
  1. Align UI `DeleteGroupDialog` visibility (`GroupInfoCard.tsx`) with backend `deleteGroup` rules (or enforce `memberships.length <= 1` on backend if intended); rename `isMembersFull` in `useGroupPageController.ts` to `hasMinimumMembersToStart`.
  2. Mark pending `Invite` rows `CANCELLED` inside `GroupsCoreService.startGroupCycle`; decide whether to implement sent-invite listing/`PATCH /invites/:id/cancel` in `InvitesController` for MVP; replace `"EXPIRED"` with `"CANCELLED"` in `invite.types.ts` and `invite.constants.ts`.
  3. Support optional `position` on `FREECHOOSING` invite-code join or remove unused slot argument from `useInviteCode.ts`.
  4. Include accrued late penalty and pending one-time organizer fee in `PaymentsScheduleService.computeNextUnpaidContribution` (`GET /payments/nearest-due`), or clearly label it as base contribution in UI.
  5. Audit unemitted `ActivityType.PAYMENT_OVERDUE`, `ActivityType.PENALTY_APPLIED`, and `NotificationType.REMINDER` mappers for MVP wiring vs removal.
- **Acceptance Criteria:** Frontend and backend agree on unstarted group deletion, invite statuses, and `nearest-due` contribution math.

### BL-011 — Resolve Design Token, Modal Accessibility, Avatar Seed, & Form Standardization Gaps
- **Linked Issue:** `ISS-011` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Add `--warning-border` / `--color-warning-border` tokens in `apps/web/src/app/globals.css` (Light + Dark) for `DigitalPayoutNoticeBanner` and `PayoutRecipientAccounts`; either implement deterministic `seed` rendering in `UserAvatar.tsx` or remove the unused `seed` prop; migrate `GroupAnnouncementDialog.tsx` and `AvatarCropModal.tsx` onto `@base-ui/react` `Dialog`; migrate `EditGroupBasicsFields.tsx`, `OrganizerInviteSection.tsx`, and payment modals onto `FormFieldShell` (fixing `|| 3` immediate clamp on cleared `maxMembers`); remove dead desktop collapse branching or implement desktop sidebar collapse cleanly; align `Footer` links and default `payoutSequence` fallback (`"MANUAL"` vs `"RANDOM"`).
- **Acceptance Criteria:** Zero undefined CSS border utilities; all modals support keyboard Escape and focus trapping; `CreateGroupUI` fallback matches `useCreateGroupController` default (`MANUAL`).

### BL-012 — Consolidate Dual Socket.IO Clients & Align `url.ts` Config Fallback
- **Linked Issue:** `ISS-012` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Share a single authenticated Socket.IO client provider across `DashboardClientLayout` (`useNotificationSocket`) and `useGroupSocket`, emit `leave-group` on group route unmount, and align `url.api` fallback behavior in `apps/web/src/shared/config/url.ts` with `apps/web/src/shared/lib/axios.ts`.
- **Acceptance Criteria:** Navigating to `/group/[groupId]` reuses one WebSocket connection and cleanly leaves rooms on route exit.

---

## P2: Test, CI & Infrastructure Hardening

### BL-013 — Expand CI With API E2E, Live Postgres/Redis Checks, Shared-Schemas & Frontend Tests
- **Linked Issue:** `ISS-013` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Add `pnpm --filter api test:e2e` to `.github/workflows/ci.yml`; configure a CI Postgres + Redis integration job verifying `prisma migrate deploy`, `CHECK` constraints, `FOR UPDATE` locks, and live `RateLimiterRedis`; add unit tests in `packages/shared-schemas` (`penalty-calculator.ts`, `has-usable-payment-account.ts`, `create-group.schema.ts`, `payment.schema.ts`); add controller specs for `Auth`, `Users`, `Groups`, `Payments`, and `Invites`; establish frontend smoke tests (`apps/web`) and Jest coverage exclusions/thresholds (`[TBD — Owner Decision Required]`).
- **Acceptance Criteria:** CI runs unit, E2E, and shared-schema suites on every push/PR to `master`; all 10 NestJS controllers have meaningful unit tests.

### BL-014 — Align Docker Compose Redis Versions, Env Pass-Throughs, & Prod Migration Runbook
- **Linked Issue:** `ISS-014` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Align Redis image versions between `docker-compose.yaml` (`redis:8.4.6-alpine`) and `docker-compose.prod.yaml` (`redis:7-alpine`); pass optional `AWS_*` env vars to `api` and `NEXT_PUBLIC_WEBSOCKET_URL` build arg to `web` in `docker-compose.prod.yaml`; remove or simplify the manual `shared-schemas/dist` copy workaround in `apps/api/Dockerfile`; formalize `prisma migrate deploy` execution in prod deployment runbook/entrypoint.
- **Acceptance Criteria:** Dev and prod Docker stacks use matching Redis major/minor images and document every variable in `envSchema`.

### BL-015 — Align Backend `tsconfig.json` & ESLint Strictness With Monorepo Standards
- **Linked Issue:** `ISS-015` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Incrementally enable `noImplicitAny`, `strictBindCallApply`, and `noFallthroughCasesInSwitch` in `apps/api/tsconfig.json`, and upgrade `@typescript-eslint/no-explicit-any` from `'off'` to `'warn'`/`'error'` in `apps/api/eslint.config.mjs`.
- **Acceptance Criteria:** `pnpm api:build` and backend `eslint` pass under stricter TypeScript compiler checks.

---

## P3: Documentation & Dependency Cleanup

### BL-016 — Rewrite Root `README.md` to Match Verified Baseline & Link `docs/`
- **Linked Issue:** `ISS-016` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Replace stale module names (`round`, `settings`), `JWT_REFRESH_TOKEN`, `pnpm 11.5.1`, old Prisma model/enum lists, inaccurate `docker-compose` commands, and `main` branch instructions in `README.md` with verified setup instructions and relative links to [`docs/README.md`](../README.md).
- **Acceptance Criteria:** Zero factual contradictions between `README.md` and `docs/`.

### BL-017 — Remove `docs` From Root `.gitignore` After Realignment Sign-Off
- **Linked Issue:** `ISS-017` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Remove line 19 (`docs`) from `.gitignore` so all 19 Markdown documents under `docs/` are tracked by Git.
- **Acceptance Criteria:** `git status` shows `docs/` files ready to stage and commit.

### BL-018 — Prune Orphaned Shared Schemas & Centralize API-Local Request Schemas
- **Linked Issue:** `ISS-018` in [Known Issues](./known-issues.md)
- **Owner:** `[TBD — Owner Decision Required]`
- **Target Release:** `[TBD — Owner Decision Required]`
- **Scope:** Remove orphaned `requestAdvancePayoutSchema`, `updateMemberPaymentPreferenceSchema` (and evaluate unused `Membership.preferredPaymentMethod`/`paymentAccountDetails` & `submitPaymentBaseSchema.includeOrganizerFee`), `acceptInviteSchema.position`, and `markNotificationReadSchema` from `packages/shared-schemas/src/`, or wire them intentionally; move `chatRequestSchema` and `presignUploadSchema` into `@siklo/shared-schemas` and run `pnpm shared:build`.
- **Acceptance Criteria:** Every exported schema in `@siklo/shared-schemas` has verified active consumers or explicit tests.

### BL-019 — Enforce `maxActiveJoinedGroupsPerUser` (`3`) on Participating `createGroup`
- **Linked Issue:** `ISS-019` in [Known Issues](./known-issues.md)
- **Status:** Completed (`2026-12-19`)
- **Scope:** Reused `GroupsRepository.findUserMembershipsForGroupLimit` inside `GroupsCoreService.createGroup` when `isOrganizerParticipating === true`, plus 3 unit tests in `groups-core.service.spec.ts`.

### BL-020 — Align `contactNumber` Regex With PH Mobile Format (`/^09\d{9}$/`)
- **Linked Issue:** `ISS-020` in [Known Issues](./known-issues.md)
- **Status:** Completed (`2026-12-19`)
- **Scope:** Updated `signupBaseSchema.contactNumber` in `packages/shared-schemas/src/auth/signup.schema.ts` and added tests in `packages/shared-schemas/test/schemas.test.mjs`.

---

## Deferred / Post-MVP Parking Lot (Feature-Freeze Guardrail)

Per [MVP Scope](../product/mvp-scope.md), the items below are **explicitly out of scope for MVP stabilization** and require formal sign-off before entering active sprints:

- **BL-POST-001 — Paid Subscription Checkout (`PRO` ₱99/mo & `PREMIUM` ₱199/mo):** Billing integration, webhooks, subscription upgrades/downgrades, and renewal workflows (`SUBSCRIPTION_PLAN_CATALOG` currently labels `PRO` and `PREMIUM` as `Coming Soon`).
- **BL-POST-002 — Automated Password-Reset & Transactional Emails:** Self-service password reset tokens and email provider setup (manual recovery via `support@siklo.ph` is intentional for MVP; `resend` was pruned).
- **BL-POST-003 — Exportable Cycle Reports:** CSV/PDF cycle ledger export endpoints and UI listed as planned on `PRO`/`PREMIUM` tiers in `PRICING_PLANS`.
- **BL-POST-004 — Commercial Siklo AI Assistant Rollout:** Production launch and expansion of `/chat` for paying `PREMIUM` subscribers.
- **BL-POST-005 — Native Mobile Clients & Multi-Node WebSocket Clustering:** React Native/mobile apps and multi-instance Redis Socket.IO pub/sub scaling.
