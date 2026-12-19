# Non-Functional Requirements

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/commons/**`, `apps/api/src/infrastructure/**`, `apps/api/src/modules/health/health.controller.ts`, `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`, `apps/web/src/app/globals.css`, `apps/web/src/shared/motion/**`, `apps/web/src/shared/lib/axios.ts`, `.github/workflows/ci.yml`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `apps/api/Dockerfile`, `apps/web/Dockerfile` |
| **Related Docs** | [Functional Requirements](./functional-requirements.md), [Acceptance Criteria](./acceptance-criteria.md), [Architecture](../architecture/architecture.md), [System Design](../architecture/system-design.md), [Security](../architecture/security.md), [Testing Strategy](../engineering/testing-strategy.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Purpose & Ground-Truth Policy

This document separates **Observed Implemented Controls** (directly enforced by code, database schema/migrations, container definitions, and CI workflows in the working tree) from **Unset Targets** (`[TBD — Owner Decision Required]`), where product/operations thresholds have not yet been defined in code. No numeric SLAs, uptime targets, or compliance certifications are fabricated.

### ID Summary

| Prefix | Domain | ID Range | Count |
| --- | --- | --- | --- |
| `NFR-SEC-*` | Security, Privacy & Abuse Prevention | `NFR-SEC-001` .. `NFR-SEC-006` | 6 |
| `NFR-REL-*` | Reliability, Concurrency & Data Integrity | `NFR-REL-001` .. `NFR-REL-004` | 4 |
| `NFR-PERF-*` | Performance, Indexing & Payload Bounds | `NFR-PERF-001` .. `NFR-PERF-004` | 4 |
| `NFR-MNT-*` | Maintainability, Code Hygiene & Testing | `NFR-MNT-001` .. `NFR-MNT-004` | 4 |
| `NFR-UX-*` | Usability, Accessibility, Motion & Theme | `NFR-UX-001` .. `NFR-UX-004` | 4 |
| `NFR-OPS-*` | Operations, Deployment, CI & Observability | `NFR-OPS-001` .. `NFR-OPS-005` | 5 |

---

## 2. Security, Privacy & Abuse Prevention (`NFR-SEC-*`)

### NFR-SEC-001: HTTP Security Headers & Fingerprinting Suppression
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `configureApp` in `apps/api/src/main.ts` disables Express `x-powered-by` header (`app.disable('x-powered-by')`) and reads `TRUST_PROXY` (`0..5`, default `0`).
  - Both API (`apps/api/src/main.ts`) and Web (`apps/web/next.config.ts`) emit full HTTP security headers including `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and production `Strict-Transport-Security: max-age=31536000; includeSubDomains` (`poweredByHeader: false` in Next.js). See [Security Architecture](../architecture/security.md#42-http-security-headers-appsapisrcmaints--appswebnextconfigts).

### NFR-SEC-002: Cross-Origin & CSRF Guardrails (HTTP & WebSocket)
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `app.enableCors` restricts HTTP CORS origin strictly to `[new URL(FRONTEND_URL).origin]` with `credentials: true`.
  - Custom Express middleware in `apps/api/src/main.ts` blocks unsafe HTTP methods (anything other than `GET`, `HEAD`, `OPTIONS`) with `403 { message: 'Request origin is not allowed' }` whenever:
    - An `Origin` header is present and its normalized origin does not equal `frontendOrigin`, OR
    - An `access_token` cookie is present and `origin !== frontendOrigin` (blocking cookie CSRF from null/missing/mismatched origins).
  - `WebsocketGateway.afterInit` (`apps/api/src/modules/websocket/websocket.gateway.ts`) configures Engine.IO `Access-Control-Allow-Origin` to `FRONTEND_URL` origin with credentials and rejects mismatched origins in `allowRequest` (`'Origin not allowed'`).
- **Unset Targets:**
  - Additional double-submit CSRF token policy for non-browser clients: `[TBD — Owner Decision Required]`

### NFR-SEC-003: Credential Hashing, HttpOnly Cookie Sessions & Instant Revocation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Passwords hashed with `bcrypt` cost factor `10` (`AuthService.hashPassword` in `apps/api/src/modules/auth/auth.service.ts`); missing-email sign-ins run `bcrypt.compare` against `DUMMY_BCRYPT_HASH` to normalize response timing.
  - Access JWT signed with `JWT_ACCESS_TOKEN` (`min(32)` chars enforced by `envSchema`) with `expiresIn: '1d'` (`TokenModule`, `apps/api/src/modules/token/token.module.ts`) carrying `{ sub, sessionVersion }`.
  - Session stored in HttpOnly cookie `access_token` (`maxAge: 86,400,000ms` / 24h, `path: '/'`, `secure: isProduction`, `sameSite: isProduction ? 'none' : 'lax'`).
  - `JwtAuthGuard` and Socket.IO handshake middleware query `User.sessionVersion` on every request/connection and reject stale tokens.
  - `AuthService.signOut` and `UsersService.changeUserPassword` increment `User.sessionVersion` and terminate active sockets via `WebsocketService.disconnectUser`.
- **Unset Targets:**
  - JWT secret rotation cadence and multi-device session revocation UI / shorter token TTL with refresh rotation: `[TBD — Owner Decision Required]`

### NFR-SEC-004: Role-Based Authorization & Sensitive Field Redaction
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - All workspace REST endpoints (except `/health`, `POST /auth/signin`, `POST /auth/signout`, `POST /users`) require `@UseGuards(JwtAuthGuard)`.
  - Group-scoped endpoints (`GET /groups/:id`, `GET /groups/:groupId/activities`, `WebsocketGateway.handleJoinGroup`) require caller to be `organizerId` or hold a `Membership` record.
  - Organizer-only mutations (`startGroupCycle`, `updateGroup`, `deleteGroup`, `removeMember`, `sendAnnouncement`, `createInvite`, `getPendingPayments`, `verifyPayment`, `rejectPayment`, `disbursePayout`) enforce `group.organizerId === userId` (`403 Forbidden`).
  - Beneficiary-only confirmation (`confirmPayoutReceipt`) enforces `round.recipientId === userId` and `Membership` existence.
  - `GroupsCoreService.getGroupById` strips `user.paymentAccounts` for other members when the requester is neither `group.organizerId` nor that member.
  - `PaymentsSubmissionService` blocks organizers from using `verifyPayment`/`rejectPayment` on their own payments (`409 Conflict`).
- **Unset Targets:**
  - Admin/support RBAC role model for platform operators (for `/forgot-password` and deletion requests): `[TBD — Owner Decision Required]`

### NFR-SEC-005: Strict Input Validation & Image Data URL Sanitization
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `ZodValidationPipe` + `@siklo/shared-schemas` enforce type, length, range, enum, and regex constraints; `ParseUUIDPipe` validates route/query UUIDs.
  - `.strict()` rejects unexpected keys on `submitPaymentSchema`, `paymentSubmissionFormSchema`, `rejectPaymentSchema`, `disbursePayoutSchema`, `confirmPayoutReceiptSchema`, and `chatRequestSchema`.
  - `optionalProofSchema` and `safeAvatarUrlSchema` (`packages/shared-schemas/src/common/identifier.schema.ts`) accept only `""` (or `null` for avatar) or valid JPEG/PNG/WebP base64 data URLs verified by regex **and** magic bytes, rejecting SVG/HTML payloads and oversized strings.
  - Client receipt uploads strip EXIF metadata via offscreen `<canvas>` re-encoding in `useReceiptImageUpload.ts`.
  - `HttpExceptionFilter` validates incoming `x-request-id` against `/^[A-Za-z0-9_-]{1,64}$/` (falling back to `randomUUID()`) and logs `request.path` (stripping query strings).
  - `S3Service` (`apps/api/src/infrastructure/s3/s3.service.ts`) stays parked Post-MVP (`UploadsModule` removed).
- **Unset Targets:**
  - Server-side virus/malware scanning for uploaded images: `[TBD — Owner Decision Required]`

### NFR-SEC-006: Rate Limiting & Brute-Force Protection
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `RateLimitService` runs `12` config-driven `RateLimiterRedis` + `RateLimiterMemory` fallback buckets covering auth, signup, signout, password change, AI chat (checked **after** `PREMIUM`), group, invite, notification, payment, and profile writes. Canonical quota table lives in [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback).
  - Exceeding limits throws `TooManyRequestsException` (`429`) with `Retry-After` HTTP header and `retryAfterSeconds` JSON property.
- **Unset Targets:**
  - Whether auth limiters should fail-closed across multi-node clusters during Redis outage: `[TBD — Owner Decision Required]`

---

## 3. Reliability, Concurrency & Data Integrity (`NFR-REL-*`)

### NFR-REL-001: Transactional Atomicity & Row-Level Concurrency Control
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Multi-step state mutations execute inside `PrismaService.$transaction` (`createGroup`, `joinGroup`, `startGroupCycle`, `deleteGroup`, `updateGroup`, `removeMember`, `selectSlot`, `acceptInvite`, `submitPayment`, `verifyPayment`, `rejectPayment`, `disbursePayout`, `confirmPayoutReceipt`).
  - Pessimistic row locks (`SELECT id FROM "Group" WHERE id = ${groupId} FOR UPDATE` and `SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`) serialize concurrent joins, cycle starts, slot selections, edits, deletions, invite acceptances, and group-creation plan limit checks.
  - Optimistic Compare-And-Swap (`updateMany` gated by expected status) prevents double verification (`PaymentStatus.PENDING`), double rejection, double disbursement (`RoundStatus.PENDING`), double confirmation (`RoundStatus.DISBURSED`), and double invite acceptance/decline (`InviteStatus.PENDING`).
  - Activity logs inside transactions are broadcast to WebSockets only after the transaction resolves.
- **Unset Targets:**
  - Explicit database transaction timeout/isolation-level policy (`Serializable` vs default `ReadCommitted`): `[TBD — Owner Decision Required]`

### NFR-REL-002: Relational Constraints, Unique Keys & SQL Check Guards
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Unique constraints in `apps/api/prisma/schema.prisma`:
    - `User.email`, `User.contactNumber`
    - `Group.name`, `Group.inviteCode`
    - `Round(groupId, cycleNumber, roundNumber)`
    - `Membership(userId, groupId)`, `Membership(groupId, position)`
    - `Payment(groupId, roundId, userId)`
    - `Invite(groupId, inviteeId)`
  - Database `CHECK` constraints, cascading foreign keys, and indexes are documented canonically in [Database Schema](../architecture/db-schema.md#61-postgresql-check-constraints-21-total-outside-prisma-schema-syntax).
- **Unset Targets:**
  - Automated DB constraint audit / orphan cleanup policy for non-cascading foreign keys: `[TBD — Owner Decision Required]`

### NFR-REL-003: Standardized Error Handling & Degraded-Dependency Behavior
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Global `HttpExceptionFilter` (`apps/api/src/commons/filters/http-exception.filter.ts`) normalizes all errors to `{ statusCode, code, message, path, timestamp, requestId }` (+ `retryAfterSeconds` on 429), maps Prisma `P2002` to `409 Conflict` (including driver adapter constraint metadata) and `P2025` to `404 Not Found`, and hides stack traces on 500 responses (`"An unexpected error occurred"`).
  - `RedisService.onModuleInit` warns rather than crashing if Redis is temporarily unavailable at startup; `HealthController` returns `503` if PostgreSQL fails `SELECT 1` and `{ status: 'ok', database: 'ok', redis: 'degraded' }` if Redis `PING` fails.
  - Frontend `apps/web/src/app/(protected)/layout.tsx` displays a Retry UI when session check fails with non-401 network/server errors.
- **Unset Targets:**
  - Multi-instance Socket.IO Redis adapter (`@socket.io/redis-adapter` is not installed; current room state is single-process): `[TBD — Owner Decision Required]`

### NFR-REL-004: Availability, Backup & Disaster Recovery Targets
- **Status:** **Not Implemented / Out of Scope** (Operational Targets Unset)
- **Observed Implemented Controls:**
  - Docker Compose production stack configures `restart: unless-stopped` and persistent named volumes (`siklo_pgdata`, `siklo_redisdata`) in `docker-compose.prod.yaml`.
- **Unset Targets:**
  - Monthly Uptime SLA %, Recovery Point Objective (RPO), Recovery Time Objective (RTO), automated PostgreSQL backup frequency, and tested restore drills: `[TBD — Owner Decision Required]`

---

## 4. Performance, Indexing & Payload Bounds (`NFR-PERF-*`)

### NFR-PERF-001: Database Indexing & Bounded Query Limits
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Composite/partial indexes and FK cascades are maintained canonically in [Database Schema](../architecture/db-schema.md).
  - Bounded query `take` limits: `100` pending payments (`PaymentsRepository`), `50` groups (`GroupsRepository.getUserGroup`, with `20` recent activities per group), `50` activities (`ActivityRepository`), `50` notifications (`NotificationsRepository`), `50` pending invites (`InvitesRepository`).
- **Unset Targets:**
  - Cursor/offset pagination for users/groups exceeding `50`–`100` records: `[TBD — Owner Decision Required]`

### NFR-PERF-002: Request Body Caps & Client HTTP Timeouts
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Express default JSON and URL-encoded body limits capped at `100kb` (`apps/api/src/main.ts`).
  - `8mb` JSON body limit granted exclusively to the `4` `LARGE_BODY_ROUTES` (`POST /payments`, `POST /payments/disbursements`, `PATCH /payments/:id/rejection`, `PATCH /users/me/profile`; `POST /users` uses `100kb`).
  - Shared Zod constraints cap base64 proofs (`7,000,000` chars), base64 avatars (`2,000,000` chars), and AI chat arrays (`30` messages × `20` parts × `2,000` chars).
  - Axios client (`apps/web/src/shared/lib/axios.ts`) sets `timeout: 30000` (30 seconds).
- **Unset Targets:**
  - Target date/trigger for migrating `8mb` inline base64 JSON payloads to presigned `S3Service` object storage: `[TBD — Owner Decision Required]`

### NFR-PERF-003: Client Caching & WebSocket Transport Efficiency
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `useGetGroup` uses `staleTime: 300,000ms` (5 minutes) and `retry: 1`; `useDashboardData` polls `nearest-due` every `30,000ms`.
  - `useGroupSocket` and `useNotificationSocket` connect via `transports: ["websocket"]` (avoiding HTTP long-polling overhead) and invalidate targeted TanStack Query keys on `activity.created` / `notification.created` events.
- **Unset Targets:**
  - Bundle-size budgets, Core Web Vitals (LCP/INP/CLS) thresholds: `[TBD — Owner Decision Required]`

### NFR-PERF-004: Latency, Throughput & Concurrency SLAs
- **Status:** **Not Implemented / Out of Scope** (Targets Unset)
- **Observed Implemented Controls:**
  - No load-test suite or latency monitoring middleware is present in the codebase.
- **Unset Targets:**
  - p50 / p95 / p99 HTTP latency targets, AI chat response timeout SLA, peak concurrent WebSocket users, and PostgreSQL pool size limits (`DATABASE_URL` connection params): `[TBD — Owner Decision Required]`

---

## 5. Maintainability, Code Hygiene & Testing (`NFR-MNT-*`)

### NFR-MNT-001: Shared Validation & Types Monorepo Package
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `packages/shared-schemas` (`@siklo/shared-schemas`, Zod `^4.4.3`) compiles via `pnpm shared:build` (`tsc`), includes `node --test` unit tests (see [Testing Strategy](../engineering/testing-strategy.md)), and exports schemas, DTO types, enums, penalty math, `computeGroupCompletion`, payment-account helpers, and `SUBSCRIPTION_PLAN_LIMITS` / `GROUP_RULE_LIMITS`.

### NFR-MNT-002: TypeScript Strictness & Linting Enforcement
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `apps/web/tsconfig.json` and `packages/shared-schemas/tsconfig.json` enforce `"strict": true`.
  - `apps/api/tsconfig.json` enforces `"strictNullChecks": true`, `"noImplicitAny": true`, `"strictBindCallApply": true`, `"noFallthroughCasesInSwitch": true`, and `"forceConsistentCasingInFileNames": true`.
  - `apps/api/eslint.config.mjs` enforces `@eslint/js` recommended, `typescript-eslint` recommended, Prettier formatting, `@typescript-eslint/no-explicit-any: 'warn'`, and `@typescript-eslint/no-unused-vars` (`^_` ignore).
  - `apps/web/eslint.config.mjs` enforces `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.

### NFR-MNT-003: Layered Architecture & Separation of Concerns
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Backend enforces Controller -> Service -> Repository boundaries across the `11` NestJS feature modules (`activity`, `ai`, `auth`, `groups`, `health`, `invites`, `notifications`, `payments`, `token`, `users`, `websocket`; `S3Module` parked in `infrastructure/s3/`).
  - Frontend organizes App Router pages (`apps/web/src/app/**`) thinly over domain feature slices (`apps/web/src/features/<domain>/...`) and `apps/web/src/shared/**`.
- **Unset Targets:**
  - Formal PR reviewer count / branch protection rules: `[TBD — Owner Decision Required]`

### NFR-MNT-004: Automated Test Baseline & Coverage Governance
- **Status:** **Implemented & Active** (Frontend/Live DB Suites Deferred Post-MVP)
- **Observed Implemented Controls:**
  - Canonical passing test counts (`shared-schemas`, API unit, API E2E) and CI gates are maintained in [Testing Strategy](../engineering/testing-strategy.md).
  - **Observed Post-MVP Gaps:** `apps/web` has no automated UI test runner yet; live PostgreSQL/Redis integration tests and Jest `coverageThreshold` are deferred.
- **Unset Targets:**
  - Minimum Jest line/branch coverage %, live PostgreSQL/Redis E2E CI run cadence, and frontend testing framework adoption timeline: `[TBD — Owner Decision Required]`

---

## 6. Usability, Accessibility & Motion (`NFR-UX-*`)

### NFR-UX-001: Responsive Multi-Viewport Layout & Navigation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Protected workspace (`DashboardClientLayout`, `DashboardSidebar`, `DashboardMobileHeader`, `SidebarMobileDrawer`) adapts between a fixed `w-64` left sidebar on `md:`+ (`>= 768px`) viewports and a sticky `h-[61px]` mobile header + slide-over drawer (`w-72 max-w-[85vw]`) on smaller viewports.
  - Public and workspace grids scale across mobile (`grid-cols-1`), tablet (`sm:`/`md:`), and desktop (`lg:`/`xl:`) breakpoints with `overflow-x-clip` preventing horizontal scrollbars.
- **Unset Targets:**
  - Minimum supported viewport width / mobile OS & browser version compatibility matrix: `[TBD — Owner Decision Required]`

### NFR-UX-002: Reduced Motion & Keyboard Accessibility Foundations
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `MotionProvider` (`apps/web/src/shared/motion/MotionProvider.tsx`) wraps the application in `<MotionConfig reducedMotion="user" transition={SIKLO_TRANSITION.base}>`.
  - `apps/web/src/app/globals.css` includes `@media (prefers-reduced-motion: reduce)` resetting `scroll-behavior: auto`, disabling view-transition animations, minimizing `.siklo-progress` transition duration to `0.01ms`, and setting `animation: none !important` on `.siklo-shimmer::after`, `.siklo-spin-arc`, `.siklo-progress-sweep`, `.siklo-ripple`, and `.siklo-error-shake`.
  - Global `*:focus-visible` applies a `2px solid var(--brand-accent)` outline with `2px` offset while suppressing mouse-click focus rings (`*:focus:not(:focus-visible)`).
  - `NotificationSheet` closes on `Escape` keydown; modals use `@base-ui/react` dialog primitives (`apps/web/src/shared/components/ui/dialog.tsx`).
- **Unset Targets:**
  - Formal WCAG 2.1/2.2 conformance level (`AA` vs `AAA`) and screen-reader audit sign-off: `[TBD — Owner Decision Required]`

### NFR-UX-003: Theme Polarity, Numeric Legibility & Async Feedback
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `ThemeProvider` (`next-themes`) + `ThemeToggle` switch between `:root` light tokens and `.dark` CSS custom properties in `apps/web/src/app/globals.css`.
  - Monetary figures (`₱`) and cycle counters enforce `font-variant-numeric: tabular-nums lining-nums` via `.siklo-tabular` and `.siklo-metric`.
  - Async state feedback uses `sonner` `<Toaster>` (bottom-right), `ActionStateLabel`, `SikloSpinner`, and domain-specific skeletons (`DashboardSkeleton`, `GroupListSkeleton`, `ChatSkeleton`, `GroupPageLoadingState`).
- **Unset Targets:**
  - Automated color-contrast regression checks across Light and Dark tokens: `[TBD — Owner Decision Required]`

### NFR-UX-004: Localization & Copy Consistency Targets
- **Status:** **Implemented & Active** (English UI; Multilingual AI Prompt)
- **Observed Implemented Controls:**
  - All UI copy is in English with Philippine Peso (`₱`) formatting (`toLocaleString()`) and Philippine mobile format (`11` digits starting with `09`: `/^09\d{9}$/`).
  - `SIKLO_SYSTEM_PROMPT` instructs the AI assistant to match English, Tagalog, or Taglish.
- **Unset Targets:**
  - Full UI localization (`i18n`) for Tagalog or regional Philippine languages: `[TBD — Owner Decision Required]`

---

## 7. Operations, Deployment, CI & Observability (`NFR-OPS-*`)

### NFR-OPS-001: Startup Environment Schema Validation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `AppModule` runs `envSchema.parse(config)` (`apps/api/src/configs/env.schema.ts`) at boot, failing fast if `DATABASE_URL`, `DIRECT_URL`, or `FRONTEND_URL` are invalid URLs, `JWT_ACCESS_TOKEN` is `< 32` chars, or `REDIS_URL` is empty.
  - `superRefine` rejects startup when `NODE_ENV === 'production'` and `GOOGLE_GENERATIVE_AI_API_KEY` is missing.
  - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, and `AWS_S3_BUCKET` are optional at boot; `S3Service` throws `503 ServiceUnavailableException` if invoked unconfigured.
- **Unset Targets:**
  - Required startup check for `AWS_*` variables once S3 uploads go live: `[TBD — Owner Decision Required]`

### NFR-OPS-002: Containerization, Health Probes & Compose Topology
- **Status:** **Implemented & Active** (with known Compose drift)
- **Observed Implemented Controls:**
  - `GET /health` verifies PostgreSQL (`SELECT 1`, returning `503` on failure) and pings Redis (`ok` or `degraded`).
  - `apps/api/Dockerfile` and `apps/web/Dockerfile` use multi-stage `node:24-alpine` builds, `pnpm install --frozen-lockfile`, Next.js `BUILD_STANDALONE=true` output, and run as non-root `USER node`.
  - `docker-compose.prod.yaml` wires `postgres:16-alpine`, `redis:7-alpine`, `api` (port `3001`, healthcheck polling `http://127.0.0.1:3001/health` every `30s`), and `web` (port `3000`, dependent on healthy `api`).
  - **Observed Drift:** Local `docker-compose.yaml` runs `redis:8.4.6-alpine` whereas `docker-compose.prod.yaml` runs `redis:7-alpine`, and `docker-compose.prod.yaml` does not pass `AWS_*` env vars to `api`.
- **Unset Targets:**
  - Production hosting provider, TLS termination proxy, and container orchestration platform: `[TBD — Owner Decision Required]`

### NFR-OPS-003: Continuous Integration Pipeline
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `.github/workflows/ci.yml` triggers on `push` (`master`, `features/*`) and `pull_request` (`master`), running on `ubuntu-latest` with Node `24` and pnpm cache: `build` (`shared:build`, `shared-schemas test`, `prisma generate`, `web:lint`, `web:build`, API `eslint`, API unit tests, API `test:e2e`, `api:build`) plus `migration-check` (`postgres:16-alpine` `prisma validate` + `prisma migrate deploy`). See [Testing Strategy](../engineering/testing-strategy.md).
- **Unset Targets:**
  - Automated container build/push and CD deployment triggers in GitHub Actions: `[TBD — Owner Decision Required]`

### NFR-OPS-004: Request Tracing & Server Error Logging
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `HttpExceptionFilter` attaches `requestId` (validated client `x-request-id` or generated UUID) to every error JSON payload and logs `Unhandled request failure <requestId> on <METHOD> <path>` with stack trace on HTTP `500`.
  - NestJS `Logger` records Redis startup/connection errors, rate-limiter fallbacks, and WebSocket room join/rejection events.
- **Unset Targets:**
  - Structured JSON logging format, central log aggregation sink, APM/error tracking (e.g., Sentry/OTel), alerting thresholds, and audit-log retention duration: `[TBD — Owner Decision Required]`

### NFR-OPS-005: Release Rollback & Migration Governance
- **Status:** **Not Implemented / Out of Scope** (Operational Targets Unset)
- **Observed Implemented Controls:**
  - Schema changes are versioned as ordered Prisma SQL migrations under `apps/api/prisma/migrations/` (canonical count and history in [Database Schema](../architecture/db-schema.md#7-migration-history-summary-35-migrations)).
- **Unset Targets:**
  - Zero-downtime migration procedure, production `prisma migrate deploy` execution step, and rollback SOP: `[TBD — Owner Decision Required]`
