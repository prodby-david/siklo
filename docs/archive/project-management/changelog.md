# Changelog

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `git log`, `git status`, `apps/api/package.json`, `apps/web/package.json`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `packages/shared-schemas/src/**`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `.github/workflows/ci.yml` |
| **Related Docs** | [Documentation Hub](../README.md), [Known Issues](./known-issues.md), [Realignment Backlog](./backlog.md), [Architecture Decisions](../engineering/decisions.md) |

All notable changes in the Siklo monorepo (`apps/web`, `apps/api`, `packages/shared-schemas`) are recorded below from `git log` on `master`.

> **Note:** No formal tagged semver releases exist yet (`apps/api/package.json` is `0.0.1`, `apps/web/package.json` is `0.1.0`, root `package.json` is `1.0.0`).

---

## [Unreleased — S3 Object Storage (`BL-POST-005c` / `GAP-004`)] — 2026-12-22
- **S3 Provider & Presigner (`apps/api/src/infrastructure/s3`):** Configured `S3Client` with `requestChecksumCalculation: 'WHEN_REQUIRED'` (preventing empty-body CRC32 failures on browser `PUT` uploads), added `readObjectHeaderBytes`, `signOptionalKey`, and `deleteObjectSafely` with `Logger` warnings, and expanded `s3.service.spec.ts`.
- **Shared Upload Schemas & Key Format (`packages/shared-schemas`):** Added `uploads/upload.schema.ts` (`UPLOAD_CATEGORIES`, `UPLOAD_CATEGORY_RESOURCE`, `ALLOWED_IMAGE_MIME_TYPES`, `UPLOAD_MAX_BYTES`, `MIME_TO_EXT`, `createPresignedUploadSchema`), switched `optionalProofSchema` and `safeAvatarUrlSchema` to strict 4-segment S3 keys (`{resources}/{userId}/{category}/{unique_uuid}.{file_extension}`), added `disbursePayoutFormSchema`, and updated `schemas.test.mjs`.
- **Presign Service, Controller & API Hardening (`apps/api`):** Added `@Global()` `UploadsModule` (`POST /uploads/presign` with `JwtAuthGuard`, `RateLimitGuard`, `'upload-write'` `30/15m` bucket) and `UploadsService` (permission checks, key generation, and post-upload S3 `HeadObject` + 12-byte magic-byte validation with invalid-object auto-delete); wired pre-transaction validation, post-commit old-key cleanup, and read-side signing (after peer redaction) into `users`, `groups`, and `payments`; removed `8mb` `LARGE_BODY_ROUTES` (`100kb` uniform JSON limit); required `AWS_*` vars in `production` in `env.schema.ts`.
- **Frontend Upload-on-Submit & CSP (`apps/web`, `docker-compose.prod.yaml`):** Added `uploadImageToS3.ts` (native `fetch` `PUT`, no cookies), switched `useReceiptImageUpload.ts` and `cropImage.ts`/`AvatarUploader.tsx` to `<canvas>` `Blob` upload-on-submit with per-`Blob` retry cache, separated `avatarPreview` from React Hook Form state in `useProfileSettings.ts`, and added `NEXT_PUBLIC_S3_ORIGIN` to `next.config.ts` (`img-src` + `connect-src`), `apps/web/Dockerfile`, and `docker-compose.prod.yaml`.

## [Unreleased — Cleanup (`GAP-004b/c` & `GAP-005`)] — 2026-12-22
- **Shared Package & Docker Packaging (`GAP-004b`):** Added `"files": ["dist"]` to `packages/shared-schemas/package.json` so `pnpm --filter api deploy --prod` always bundles compiled `dist/`, and removed the redundant `cp -r` fallback copy in `apps/api/Dockerfile`.
- **API Lint Glob Alignment (`GAP-004c`):** Updated `apps/api/package.json` `lint` and `lint:fix` scripts from `{src,apps,libs,test}/**/*.ts` to `"src/**/*.ts" "test/**/*.ts"` to match `.github/workflows/ci.yml`.
- **Dead Enum UI Branches (`GAP-005`):** Removed unemitted `PAYMENT_OVERDUE` and `PENALTY_APPLIED` entries (plus unused `AlertTriangle` and `ShieldAlert` imports) from `apps/web/src/features/groups/constants/activity.constants.ts` and removed `REMINDER` switch cases from `apps/web/src/features/notifications/utils/notification.mapper.ts`. Kept PostgreSQL and `@siklo/shared-schemas` enum values reserved for `BL-POST-005b`, and kept `S3Module` / `S3Service` intact for `BL-POST-005c`.

## [Unreleased — Gap Closure (`GAP-001`–`GAP-003`)] — 2026-12-20
- **Activity Privacy Fix (`GAP-001`):** Removed `referenceNumber`, `rejectionReason`, `disbursementReferenceNumber`, and `receiptNotes` interpolation from new `Activity.description` writes in `payments-submission.service.ts` and `payments-payout.service.ts` (preserving `rejectionReason` in private payer-only rejection notifications); added regression assertions in `payments.service.spec.ts`.
- **Stage 3 Button Copy (`GAP-002`):** Updated `DisbursePayoutAction.tsx` labels so Stage 3 no longer claims the group is complete or the next turn/cycle has started before Stage 4 beneficiary receipt confirmation.
- **Production Compose (`GAP-003`):** Forwarded `TRUST_PROXY` (default `0`) to `api` and added a one-shot `migrate` service (`target: builder`) running `prisma migrate deploy` before `api` starts in `docker-compose.prod.yaml`.

## [Unreleased — PH Compliance Consent & Policy Updates] — 2026-12-19
- **Shared Policy Constants & Validation (`packages/shared-schemas`):** Added `POLICY_VERSION` (`"2026-12-19"`) and `POLICY_LAST_UPDATED` (`"December 19, 2026"`) in `constants/policy.constants.ts`; required `acceptedPolicies: true` on `createUserSchema` only (leaving `userProfileSettingSchema` unchanged); added tests in `schemas.test.mjs`.
- **Consent Tracking (`apps/api/prisma`, `apps/api/src/modules/users`):** Added nullable `termsAcceptedAt`, `privacyAcceptedAt`, and `policyVersion` columns on `User` via migration `20261219000000_add_user_policy_consent` (`36` migrations total); `UsersService.createUser` strips `acceptedPolicies` and stamps consent server-side; updated unit and E2E specs.
- **Privacy Policy, Terms & Signup Checkbox (`apps/web`):** Expanded `policy.constants.ts` and `terms.constants.ts` for RA 10173 transparency (independent operator John David Gaspar, `support@siklo.ph`, complete data inventory, AI/cloud processors, peer redaction, 18+ eligibility, 30-day anonymization retention, NPC rights/breach notification); wired `PolicyContent.tsx` to `POLICY_LAST_UPDATED` / `POLICY_VERSION`; added an unchecked required consent checkbox on `/signup` only.

## [Realignment Commits] — 2026-12-19
- `3284b29`: Committed the initial documentation suite (`18` core docs + `docs/README.md` = `19` files) and synced `README.md` and `AGENTS.md`.
- `d92ba97`: Refactored `apps/web` with security headers (`CSP`, `Permissions-Policy`, prod `HSTS`), shared UI modules (`SocketProvider`, `FormFieldShell`, `SupportContactCard`, `BillingCycleSelector`), AI draft handoff (`groupDraftStorage.ts`), `<canvas>` receipt EXIF stripping, and dead-code removal.
- `10092b8`: Hardened `apps/api` auth (`TRUST_PROXY`, split login buckets, email re-auth + `sessionVersion++`), rate limiting (`12` buckets + `RateLimiterMemory` fallback), group lifecycle (`GroupsCycleService`, `selectCurrentCollectionRound`, participating `3`-group cap), `HealthController` caching/timeout, AI guards, and expanded unit + E2E specs (`36` unit suites / `175` tests, `1` E2E suite / `9` tests).
- `8b0b750`: Committed database migrations for cascade deletes, composite/partial indexes, and `21` PostgreSQL `CHECK` constraints (`35` migrations total).
- `cc85f3e`: Consolidated shared rules/calculators (`computeGroupCompletion`, `penalty-calculator.ts`, `has-usable-payment-account.ts`, `chatRequestSchema`, `/^09\d{9}$/`) into `@siklo/shared-schemas` with `schemas.test.mjs` (`8` `describe` suites / `21` tests).
- `af3113c`: Updated `.github/workflows/ci.yml` (`shared-schemas test`, `test:e2e`, `migration-check`), Dockerfiles, `docker-compose.yaml` (`redis:7-alpine`, `127.0.0.1:5433:5432`), `docker-compose.prod.yaml` (added `redis` and optional `AWS_*`), and removed `docs` from `.gitignore`.
- `385161e`: Pruned unused packages (`resend`, `@nestjs/throttler`, passport/upstash packages, root `zod`, `date-fns`, web `@ai-sdk/react`/`ai`), moved `shadcn`/`tw-animate-css`/`ollama-ai-provider-v2` to `devDependencies`, upgraded Next.js `16.4.5` & React `19.3.1`, and added `shared-schemas` test script + check-only API lint.

### Earlier Realignment Notes (Now Committed in `385161e`–`3284b29`)
- **Participating Organizer `3`-Group Cap (`groups-core.service.ts`):** Reused `GroupsRepository.findUserMembershipsForGroupLimit` inside `createGroup`'s `lockUserForUpdate` transaction to enforce `GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser` (`3`, `409 Conflict`) when `isOrganizerParticipating === true` (completed groups and manager-only groups stay exempt). Added 3 unit tests in `groups-core.service.spec.ts`.
- **PH Mobile `contactNumber` Consistency (`packages/shared-schemas/src/auth/signup.schema.ts`):** Tightened `contactNumber` from `/^\d{11}$/` to `/^09\d{9}$/` (trimmed) matching `paymentAccountDetailsSchema` e-wallet rules; added test coverage in `schemas.test.mjs`.
- **DRY Documentation Re-Sync:** Re-synced all `19` `docs/` files, `README.md`, and `AGENTS.md` to the verified live baseline (`36/36` API unit suites / `175` tests, `8/8` shared-schema suites / `21` tests, `1/1` E2E suite / `9` tests).

## [Unreleased — Audit Phases 1–4 (`#1`–`#20`)] — 2026-12-16
- **Phase 1–2 (Security, Data Integrity & Auth/UI Fixes):** Added `Payment.round` `ON DELETE CASCADE` (`20261215120000_cascade_payment_round_delete`), signout `sessionVersion` CAS + `auth-signout` throttle, `TRUST_PROXY` (`0..5`, default `0`) + split login buckets (`login`, `loginIp`, `loginEmail`), Redis `enableOfflineQueue: false` + `connectTimeout: 3000`, peer receipt/disbursement redaction, manager-only `deleteGroup` guard, `confirmPayoutReceipt` lock, `/invites` notification CTA routing, and auth/cache/socket transition fixes.
- **Phase 3 (Schema, Hardening & EXIF Stripping):** Added `20261216000000_phase3_schema_and_indexes` (dropped legacy `Membership.preferredPaymentMethod`/`paymentAccountDetails`, dropped 4 unused indexes, added `Activity_groupId_activity_createdAt_idx` & partial `Notification_userId_unread_idx`, added `10` upper-bound/state `CHECK` constraints). Configured `PrismaPg` pool (`max: 20`, `30s` idle, `5s` connect), JWT `exp` check & auto-disconnect timer in `WebsocketGateway`, evict-before-broadcast on member removal, `maxOutputTokens: 1024` / `25s` timeout / `429` mapping in `AiService`, `notification-write` (`60/15m`) throttle, `HealthController` `3s` cache & `1s` ping timeout, removed `POST /users` from `LARGE_BODY_ROUTES` (`createUserSchema` omits `avatarUrl`), UTC `23:59:59.999Z` penalty deadline normalization, resubmission penalty clock cap, `poweredByHeader: false` + `Permissions-Policy` + prod HSTS in `next.config.ts`, offscreen `<canvas>` receipt EXIF stripping, `PAYOUT` grouped under `"PAYMENT"` filter, and `redis.service.spec.ts`.
- **Phase 4 (DRY, SOLID, KISS & Dependency Cleanup):** Moved `computeGroupCompletion` to `@siklo/shared-schemas`, tightened PH e-wallet regex (`/^09\d{9}$/`), removed `date-fns` (replaced with `Intl.RelativeTimeFormat`), removed root `zod`, moved `shadcn`/`tw-animate-css`/`ollama-ai-provider-v2` to `devDependencies` (lazy dynamic import in `AiService`), refactored `RateLimitService` to config-driven `limiters` map, extracted `GroupsCycleService` and `selectCurrentCollectionRound`, merged `PaymentsManagementService` into `PaymentsScheduleService`, removed pass-through wrappers & `PerspectiveStage`, simplified `OdometerNumber` to CSS `tabular-nums`, removed global `OpticalSurface` window listeners, merged `SupportContactCard`, split `ChatUI` into `ChatPaywallView`/`ChatWorkspace`, added `BillingCycleSelector` and `invalidatePaymentQueries`, and updated `SocketProvider` / reconnect-only WS invalidation.

---

## [Unreleased — Stabilization Waves 1–4 (`BL-001`–`BL-018`)] — 2026-12-15

Completed all four planned stabilization waves addressing `ISS-001` through `ISS-018` while holding Post-MVP items (`BL-POST-001`–`BL-POST-005`) behind the feature-freeze boundary.

### Wave 1 — Security, Concurrency & Data Integrity (`BL-001`–`BL-005`)
- **Rate Limiting (`rate-limit.service.ts`, `rate-limit.guard.ts`, `@RateLimitPolicy`):** Added `RateLimiterMemory` `insuranceLimiter` + `rejectIfRedisNotReady: true` fallback across auth, AI, and controller write policies (`group-write`, `invite-write`, `payment-write`, `profile-write`); moved AI quota consumption after the `SubscriptionPlan.PREMIUM` check and wrapped provider failures in `503 ServiceUnavailableException`.
- **Headers, Origin & WS Security (`main.ts`, `next.config.ts`, `websocket.gateway.ts`, `buildErrorResponse.ts`):** Added `Content-Security-Policy` headers on both API and Next.js responses, standardized the unsafe-method `403` Origin JSON envelope (`statusCode`, `code`, `message`, `path`, `timestamp`, `requestId`), unified origin normalization (`normalizeOrigin`), and enforced strict `Origin` header validation on production WebSocket handshakes.
- **Account Re-Auth & Group Privacy (`users.service.ts`, `ProfileEditSheet.tsx`, `groups-core.service.ts`):** Required `currentPassword` verification, `sessionVersion` increment, WS disconnect, and cookie refresh when updating `User.email`; stripped `inviteCode` for non-organizers in `getUsersGroup` and `getGroupById`, plus redacted peer `preferredPaymentMethod`/`paymentAccountDetails` in `getGroupById`.
- **Lock Ordering & Cascade Integrity (`groups-members.service.ts`, `invites.service.ts`, `payments-*.service.ts`, Prisma migration `20261215000000`):** Enforced strict `User -> Group` row locking order on cross-group joins and atomic invite acceptance, moved payout round lookup inside `$transaction`, added status-guarded `resubmitPaymentRecord`, and added `onDelete: Cascade` to `Group` child relations (`Round`, `Membership`, `Payment`, `Activity`, `Notification`).

### Wave 2 — Validation, UX Bugs, Uploads Hygiene & Single Socket (`BL-006`–`BL-012`)
- **Shared Validation & Uploads Cleanup (`packages/shared-schemas`, `AvatarUploader.tsx`, `app.module.ts`):** Enforced `GROUP_RULE_LIMITS.maxCyclesPerGroup` (`10`) and `minMembersPerGroup` (`3`), added JPEG/PNG/WebP base64 magic-byte verification in `identifier.schema.ts`, added post-crop `2_000_000` char validation in `AvatarUploader.tsx`, and removed the empty `UploadsModule` scaffold while keeping `S3Service` parked for Post-MVP.
- **AI Draft Handoff & Ledger/Invite Alignment (`groupDraftStorage.ts`, `ChatUI.tsx`, `DisbursePayoutAction.tsx`, `TurnActionPanel.tsx`, `GroupCycleActionBanner.tsx`, `groups-core.service.ts`, `paymentCalculator.ts`):** Wired `sessionStorage` draft handoff from `/chat` to `/group/create`; fixed multi-cycle payout button copy and non-participating organizer slot UI; removed dead `onOpenPay`; normalized `"PAID"` / `"RECEIVED"` checks (`useGroupRoundsStatus`); cancelled pending invites on cycle start; enforced `memberships.length <= 1` on `deleteGroup` to match `GroupInfoCard`; aligned `InviteStatus` `"CANCELLED"`; added sparse `FREECHOOSING` compaction warning in UI; shared `calculateContributionDue` math across submission and `GET /payments/nearest-due`.
- **Design System & Single Socket (`globals.css`, `GroupAnnouncementDialog.tsx`, `AvatarCropModal.tsx`, `EditGroupBasicsFields.tsx`, `SocketProvider.tsx`, `url.ts`):** Added `--color-warning-border` tokens, migrated custom overlays onto `Dialog`, allowed clearing `maxMembers` in edit forms, removed unused `UserAvatar` `seed` prop, updated marketing footer links to public routes, aligned `url.api`, and consolidated dashboard/group WebSockets into `SocketProvider` with clean `leave-group` on unmount.

### Wave 3 & Wave 4 — Tests, CI/Docker, Strictness, & Repo Hygiene (`BL-013`–`BL-018`)
- **Test & Strictness Hardening:** Added `packages/shared-schemas/test/schemas.test.mjs` (`node --test`), added unit specs for `Auth`, `Users`, `Groups`, `Invites`, and `Payments` controllers (`activity`/`notifications` specs strengthened), excluded boilerplate in `collectCoverageFrom`, added `test:e2e` and a Postgres 16 `prisma migrate deploy` job in `.github/workflows/ci.yml`, aligned `docker-compose.yaml` to `redis:7-alpine`, added `AWS_*` & `NEXT_PUBLIC_WEBSOCKET_URL` pass-throughs, and enabled `noImplicitAny`, `strictBindCallApply`, `noFallthroughCasesInSwitch` (`apps/api/tsconfig.json`).
- **Contract & Doc Hygiene:** Centralized `chatRequestSchema` in `@siklo/shared-schemas`, pruned verified unused schemas (`requestAdvancePayoutSchema`, `updateMemberPaymentPreferenceSchema`, `acceptInviteSchema`, `markNotificationReadSchema`, `includeOrganizerFee`), removed `docs` from `.gitignore`, rewrote root `README.md`, and synced project documentation.

---

## [Unreleased — Working Tree Realignment Baseline] — 2026-12-14

Uncommitted notes superseded by `385161e`–`3284b29` above (kept briefly for detail; `UploadsModule` and `presign-upload.dto.ts` mentioned below were removed before commit):

### Security, Auth & API Hardening
- **Request Body & CSRF/Origin Protection (`apps/api/src/main.ts`):** Added `configureApp`, `trust proxy`, `x-powered-by` removal, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, production `Strict-Transport-Security`), unsafe-method Origin verification for cookie-authenticated requests, and split JSON limits (`100kb` default vs `8mb` allowlist for `LARGE_BODY_ROUTES`).
- **Exception Filter & Request Tracing (`apps/api/src/commons/filters/http-exception.filter.ts`):** Standardized JSON error envelope (`statusCode`, `code`, `message`, `path`, `timestamp`, `requestId`), `x-request-id` sanitization, `Retry-After` header + `retryAfterSeconds` propagation on `429`, and Prisma `P2002`/`P2025` error mapping.
- **Session & Validation Pipes (`apps/api/src/commons/guards/jwt-auth.guard.ts`, `apps/api/src/commons/pipes/zod-validation.pipe.ts`, `apps/api/src/modules/auth/auth.constants.ts`):** Hardened JWT + `sessionVersion` check, single-issue Zod error messages, and `sameSite` cookie options (`'none'` in production, `'lax'` otherwise).
- **WebSocket Gateway (`apps/api/src/modules/websocket/websocket.gateway.ts`):** Added `FRONTEND_URL` origin checks (`allowRequest` + CORS headers) alongside handshake JWT + `sessionVersion` verification and group membership checks on `join-group`.
- **Rate Limiter & Health Check (`apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`, `apps/api/src/modules/health/health.controller.ts`):** Added `signup`, `passwordChange`, and `aiChat` Redis limiters alongside `login`, plus Redis ping status (`ok` / `degraded`) in `GET /health`.

### Database Schema & Shared Domain Consolidation
- **Database Hardening Migration (`apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`, `apps/api/prisma/schema.prisma`):** Added composite/descending indexes (`Group`, `Round`, `Payment`, `Activity`, `Notification`, `Invite`) and PostgreSQL `CHECK` constraints enforcing positive amounts, `maxMembers >= 3`, `cycleDuration >= 1`, `Membership.position >= 1`, and `Payment.totalAmount = baseAmount + penaltyAmount + organizerFeeAmount`.
- **Shared Constants & Calculators (`packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `packages/shared-schemas/src/common/penalty-calculator.ts`, `packages/shared-schemas/src/common/has-usable-payment-account.ts`):** Consolidated `SUBSCRIPTION_PLAN_LIMITS`, `GROUP_RULE_LIMITS`, `resolveSubscriptionPlanKey`, penalty math, and payment-account helpers into `@siklo/shared-schemas`; removed duplicated constants/helpers from `apps/api/src/commons/` and `apps/web/src/shared/utils/hasUsablePaymentAccount.ts`.
- **Service & Dead Code Removal (`apps/api`, `apps/web`):** Removed legacy wrapper/obsolete files including `apps/api/src/modules/groups/groups.service.ts`, `apps/api/src/modules/payments/payments.service.ts`, `apps/api/src/modules/activity/schema/create-activity.schema.ts`, `apps/web/src/app/(protected)/group/[groupId]/logs/page.tsx`, `apps/web/src/features/auth/forgot-password/hooks/useForgotPassword.ts`, `apps/web/src/features/payments/api/requestAdvancePayout.ts`, `apps/web/src/features/settings/components/NotificationSettings.tsx`, and unused SVG/PNG assets in `apps/web/public/images/`.

### Infrastructure, Scaffolding & Dependencies
- **S3 & Uploads Scaffold (`apps/api/src/infrastructure/s3/`, `apps/api/src/modules/uploads/`):** Added `S3Service` (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`), optional `AWS_*` env validation (`apps/api/src/configs/env.schema.ts`), and empty `UploadsModule`/`UploadsController`/`UploadsService` + `presign-upload.dto.ts` scaffold (not yet wired to live endpoints).
- **Dependency Pruning (`apps/api/package.json`, `apps/web/package.json`, `pnpm-lock.yaml`):** Removed 11 unused API runtime dependencies (`resend`, `@nestjs/throttler`, `@nestjs-redis/client`, `@nestjs-redis/throttler-storage`, `@upstash/ratelimit`, `@upstash/redis`, `redis`, `passport`, `passport-jwt`, `@nestjs/passport`, `@nestjs/mapped-types`) and 4 API dev dependencies (`@eslint/eslintrc`, `@types/passport-jwt`, `source-map-support`, `ts-loader`); removed unused `@ai-sdk/react`, `ai`, and `eslint-module-utils` from `apps/web`; upgraded `next` (`16.3.0` -> `16.4.5`) and `react`/`react-dom` (`19.2.8` -> `19.3.1`).
- **Docker & CI Updates (`docker-compose.prod.yaml`, `docker-compose.yaml`, `.github/workflows/ci.yml`):** Added `redis:7-alpine` service and `REDIS_URL` to `docker-compose.prod.yaml`, removed obsolete `RESEND_*` and `OPENROUTER_API_KEY` env vars, bound `docker-compose.yaml` Postgres port to `127.0.0.1:5433:5432`, and switched CI backend lint to non-mutating `eslint` (`--fix` moved to `lint:fix`).

### Frontend Alignment & Automated Tests
- **Intentional MVP Framing (`apps/web/src/shared/constants/financial-workflow.constants.ts`, `apps/web/src/shared/components/workflow/`, `apps/web/src/shared/constants/subscription-plan.constants.ts`, `apps/web/src/features/help-support/components/HelpDirectContactCard.tsx`):** Codified the 4-stage non-custodial financial lifecycle (`0%` platform cut), aligned `PRO`/`PREMIUM` Coming Soon UI with `SUBSCRIPTION_PLAN_LIMITS`, and standardized `FormFieldShell`.
- **Test Baseline (`apps/api/src/**/*.spec.ts`, `apps/api/test/app.e2e-spec.ts`):** Expanded API unit tests to `29` passing suites (`128` tests, including new specs for `http-exception.filter`, `zod-validation.pipe`, `rate-limit.service`, `s3.service`, `invites.service`, `paymentCalculator`, and `uploads` stubs) and updated `app.e2e-spec.ts` to `9` passing mocked Supertest integration tests.

---

## Milestone History (Committed on `master`)

### Milestone 8 — Cash-First Onboarding, Turn Queue & UI Polish (`2026-12-11`)
- `3a2e12b` (`2026-12-11`): Enforced cash-first `allowedPaymentMethods` defaults (`["CASH"]`) and digital transfer proof validation in `@siklo/shared-schemas`.
- `cdbada2` (`2026-12-11`): Enforced cash-first group creation rules, turn advancement, and payout disbursement guards in `apps/api`.
- `9ca6a7e` (`2026-12-11`): Refined frontend UI polish, cash-first flows, turn queue display, and motion transitions.

### Milestone 7 — Redis Rate Limiting, Self-Attested Receipts, Direct Invites & Support (`2026-09-22` – `2026-09-28`)
- `07b591c`, `a0b8910`, `bba36ca` (`2026-09-22`): Added `Invite` schema/migration, `InvitesModule` REST endpoints (`POST /invites`, `GET /invites`, `PATCH /invites/:id/accept`, `PATCH /invites/:id/decline`), and frontend received-invites cards.
- `2c722c6`, `7ea3508` (`2026-09-22`): Added `SubscriptionPlan` (`FREE`/`PRO`/`PREMIUM`) schema, plan capacity checks in group creation, and profile avatar upload UI.
- `019098f`, `5c1d580`, `a124330` (`2026-09-22` – `2026-09-26`): Added `PaymentVerificationSource` (`ORGANIZER_APPROVED`, `ORGANIZER_SELF_ATTESTED`) and organizer self-confirmed payout receipt support.
- `cd1cf0a`, `f6566e1`, `bd1810b` (`2026-09-22` – `2026-09-27`): Added Redis container service, `envSchema` validation, and Redis-backed signin rate limiting.
- `f15bf4b`, `9de65d6`, `326ae98`, `dc7aee9`, `7278772` (`2026-09-26` – `2026-09-28`): Added `/assistance` page, profile avatar cropper (`react-easy-crop`), redesigned `/chat` UI, updated pricing/policy marketing copy, and fixed logo SVG transparency.

### Milestone 6 — Organizer Participation, Fee Rules & Component Decomposition (`2026-09-05` – `2026-09-19`)
- `3ea385f`, `d94ca0e`, `754201a` (`2026-09-05`): Enforced `isOrganizerParticipating` and optional one-time `organizerFeeAmount` rules across shared schemas, migrations, and group completion logic.
- `806a9de`, `9c76c3d`, `d1778ee` (`2026-09-12` – `2026-09-17`): Modularized frontend group/payment/auth pages, standardized RESTful routes for activities/notifications/groups, and introduced Day-0 dashboard onboarding (`c8f7f99` on `2026-09-19`).

### Milestone 5 — Financial Lifecycle Hardening & Service Decomposition (`2026-08-24` – `2026-08-31`)
- `ca8a4f1`, `6157287`, `974539d`, `242b3b5`, `d4ee13f` (`2026-08-24` – `2026-08-26`): Split `PaymentsModule` into specialized domain services (`submission`, `management`, `schedule`, `payout`), enforced transactional payment/round guards and unique `(groupId, roundId, userId)` constraint, and enforced all-contributions-verified checks prior to payout disbursement.
- `0c2da0d` (`2026-08-26`): Updated GitHub Actions CI workflow to Node 24.
- `d281f4b`, `6187fe1`, `5c35145`, `20b9fbd` (`2026-08-31`): Hardened auth/token/group/payment services and implemented one-time organizer fee handling on initial payment submission.

### Milestone 4 — Payments, Notifications, Pricing & Navy Slate Theme (`2026-08-05` – `2026-08-19`)
- `26e7ae8`, `b2a1e02`, `635cda4` (`2026-08-05` – `2026-08-07`): Added activity logs, group IDOR guards, root `packageManager`/lockfile alignment, and Navy Slate visual theme tokens.
- `fa43e55`, `507822e`, `e854106`, `f1e1fe1`, `905904f` (`2026-08-11` – `2026-08-19`): Added `Payment` and `Notification` Prisma models, payment verification/rejection endpoints, notification drawer, and RESTful route modernization.

### Milestone 3 — Real-Time Activity Logs, Settings & Account Recovery (`2026-07-20` – `2026-07-26`)
- `ae67299`, `04a32fe`, `9d66c8f` (`2026-07-20` – `2026-07-21`): Added `Activity` schema, `ActivityModule`, and Socket.IO `WebsocketModule` real-time room broadcasting.
- `c47369d`, `615d77f`, `7631a3b` (`2026-07-24` – `2026-07-26`): Added `/forgot-password` view and user profile/password settings endpoints (`PATCH /users/me/profile`, `PATCH /users/me/password`).

### Milestone 2 — Shared Schemas, Groups, AI Assistant & Marketing Pages (`2026-07-04` – `2026-07-16`)
- `b529cfb`, `ab08696`, `77109bb`, `96a228b` (`2026-07-09`): Created `@siklo/shared-schemas`, wired Zod DTO validation across API and Web, implemented group cycle start & invite codes, and expanded API unit test suites.
- `38d793b`, `0197889`, `e13fb93`, `057e102` (`2026-07-13` – `2026-07-15`): Implemented Groups REST API/UI, initial AI chat assistant (`/chat`), and interactive Paluwagan simulator on `/how-it-works`.

### Milestone 1 — Monorepo Bootstrap, Auth & Core Schema (`2026-06-12` – `2026-06-30`)
- `cc2c3f9` (`2026-06-12`): Initial Siklo workspace setup.
- `88b4012`, `0cfcfb4`, `21deadd`, `a6fa87b` (`2026-06-16` – `2026-06-30`): Implemented public marketing routes, signup/signin flows, NestJS auth/users/token modules, initial Prisma migrations, and shared NestJS guards/pipes/decorators.
