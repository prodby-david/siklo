# Non-Functional Requirements

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/commons/**`, `apps/api/src/infrastructure/**`, `apps/api/src/modules/health/health.controller.ts`, `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`, `apps/web/src/app/globals.css`, `apps/web/src/shared/motion/**`, `apps/web/src/shared/lib/axios.ts`, `.github/workflows/ci.yml`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `apps/api/Dockerfile`, `apps/web/Dockerfile` |
| **Related Docs** | [Functional Requirements](./functional-requirements.md), [Acceptance Criteria](./acceptance-criteria.md), [Architecture](../architecture/architecture.md), [System Design](../architecture/system-design.md), [Security](../architecture/security.md), [Testing Strategy](../engineering/testing-strategy.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Purpose & Ground-Truth Policy

This document catalogs **implemented non-functional controls** enforced by the live codebase alongside **real current limits** (no fabricated SLAs or enterprise checklists).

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
  - `WebsocketGateway.afterInit` (`apps/api/src/modules/websocket/websocket.gateway.ts`) configures Engine.IO `Access-Control-Allow-Origin` to `FRONTEND_URL` origin with credentials, rejects mismatched origins in all environments (`'Origin not allowed'`), and rejects missing `Origin` headers when `NODE_ENV === 'production'`.

### NFR-SEC-003: Credential Hashing, HttpOnly Cookie Sessions & Instant Revocation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Passwords hashed with `bcrypt` cost factor `10` (`AuthService.hashPassword` in `apps/api/src/modules/auth/auth.service.ts`); missing-email sign-ins run `bcrypt.compare` against `DUMMY_BCRYPT_HASH` to normalize response timing.
  - Access JWT signed with `JWT_ACCESS_TOKEN` (`min(32)` chars enforced by `envSchema`) with `expiresIn: '1d'` (`TokenModule`, `apps/api/src/modules/token/token.module.ts`) carrying `{ sub, sessionVersion }`.
  - Session stored in HttpOnly cookie `access_token` (`maxAge: 86,400,000ms` / 24h, `path: '/'`, `secure: isProduction`, `sameSite: isProduction ? 'none' : 'lax'`).
  - `JwtAuthGuard` and Socket.IO handshake middleware query `User.sessionVersion` on every request/connection and reject stale tokens.
  - `AuthService.signOut`, `UsersService.changeUserPassword`, and email changes via `UsersService.updateUserProfile` increment `User.sessionVersion` and terminate active sockets via `WebsocketService.disconnectUser`.

### NFR-SEC-004: Role-Based Authorization & Sensitive Field Redaction
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - All workspace REST endpoints (except `/health`, `POST /auth/signin`, `POST /auth/signout`, `POST /users`) require `@UseGuards(JwtAuthGuard)`.
  - Group-scoped endpoints (`GET /groups/:id`, `GET /groups/:groupId/activities`, `WebsocketGateway.handleJoinGroup`) require caller to be `organizerId` or hold a `Membership` record.
  - Organizer-only mutations (`startGroupCycle`, `updateGroup`, `deleteGroup`, `removeMember`, `sendAnnouncement`, `createInvite`, `getPendingPayments`, `verifyPayment`, `rejectPayment`, `disbursePayout`) enforce `group.organizerId === userId` (`403 Forbidden`).
  - Beneficiary-only confirmation (`confirmPayoutReceipt`) enforces `round.recipientId === userId` and `Membership` existence.
  - `GroupsCoreService.getGroupById` strips `user.paymentAccounts` for peers, plus payment/disbursement proof/ref/rejection/notes fields; new `Activity.description` writes omit ref/reason/notes (`GAP-001`, fixed `2026-12-20`, uncommitted — see [Security Architecture](../architecture/security.md#32-existence-hiding--field-redaction)).
  - `PaymentsSubmissionService` blocks organizers from using `verifyPayment`/`rejectPayment` on their own payments (`409 Conflict`).

### NFR-SEC-005: Strict Input Validation & S3 Image Verification
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `ZodValidationPipe` + `@siklo/shared-schemas` enforce type, length, range, enum, and regex constraints; `ParseUUIDPipe` validates route/query UUIDs.
  - `.strict()` rejects unexpected keys on `createPresignedUploadSchema`, `submitPaymentSchema`, `paymentSubmissionFormSchema`, `rejectPaymentSchema`, `disbursePayoutSchema`, `disbursePayoutFormSchema`, `confirmPayoutReceiptSchema`, and `chatRequestSchema`.
  - `optionalProofSchema` and `safeAvatarUrlSchema` (`packages/shared-schemas/src/common/identifier.schema.ts`) enforce strict 4-segment S3 keys (`{resources}/{userId}/{category}/{unique_uuid}.{file_extension}`); `UploadsService.validateUploadedImage` verifies S3 object existence, size cap, MIME, and 12-byte magic bytes before DB persistence (auto-deleting invalid S3 objects).
  - Client receipt/avatar uploads strip EXIF metadata via offscreen `<canvas>` re-encoding (`Blob`) before direct-to-S3 `PUT`.
  - `HttpExceptionFilter` validates incoming `x-request-id` against `/^[A-Za-z0-9_-]{1,64}$/` (falling back to `randomUUID()`) and logs `request.path` (stripping query strings).

### NFR-SEC-006: Rate Limiting & Brute-Force Protection
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `RateLimitService` runs `13` config-driven `RateLimiterRedis` + `RateLimiterMemory` fallback buckets covering auth, signup, signout, password change, AI chat (checked **after** `PREMIUM`), group, invite, notification, payment, profile, and upload presign writes. Canonical quota table lives in [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback).
  - Exceeding limits throws `TooManyRequestsException` (`429`) with `Retry-After` HTTP header and `retryAfterSeconds` JSON property.

---

## 3. Reliability, Concurrency & Data Integrity (`NFR-REL-*`)

### NFR-REL-001: Transactional Atomicity & Row-Level Concurrency Control
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Multi-step state mutations execute inside `PrismaService.$transaction` (`createGroup`, `joinGroup`, `startGroupCycle`, `deleteGroup`, `updateGroup`, `removeMember`, `selectSlot`, `acceptInvite`, `submitPayment`, `verifyPayment`, `rejectPayment`, `disbursePayout`, `confirmPayoutReceipt`).
  - Pessimistic row locks (`SELECT id FROM "Group" WHERE id = ${groupId} FOR UPDATE` and `SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`) serialize concurrent joins, cycle starts, slot selections, edits, deletions, invite acceptances, and group-creation plan limit checks.
  - Optimistic Compare-And-Swap (`updateMany` gated by expected status) prevents double verification (`PaymentStatus.PENDING`), double rejection, double disbursement (`RoundStatus.PENDING`), double confirmation (`RoundStatus.DISBURSED`), and double invite acceptance/decline (`InviteStatus.PENDING`).
  - Activity logs inside transactions are broadcast to WebSockets only after the transaction resolves.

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

### NFR-REL-003: Standardized Error Handling & Degraded-Dependency Behavior
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Global `HttpExceptionFilter` (`apps/api/src/commons/filters/http-exception.filter.ts`) normalizes all errors to `{ statusCode, code, message, path, timestamp, requestId }` (+ `retryAfterSeconds` on 429), maps Prisma `P2002` to `409 Conflict` (including driver adapter constraint metadata) and `P2025` to `404 Not Found`, and hides stack traces on 500 responses (`"An unexpected error occurred"`).
  - `RedisService.onModuleInit` warns rather than crashing if Redis is temporarily unavailable at startup; `HealthController` caches results for `3s`, uses a `1s` Redis `PING` timeout, returns `503` if PostgreSQL fails `SELECT 1`, and returns `{ status: 'ok', database: 'ok', redis: 'degraded' }` if Redis is unavailable.
  - Frontend `apps/web/src/app/(protected)/layout.tsx` displays a Retry UI when session check fails with non-401 network/server errors.
- **Current Limit:** Socket.IO uses the default single-node in-memory adapter (no `@socket.io/redis-adapter`).

### NFR-REL-004: Availability & Persistence Baseline
- **Status:** **Not Implemented / Out of Scope** (SLAs not defined yet)
- **Observed Implemented Controls:**
  - `docker-compose.prod.yaml` configures `restart: unless-stopped` and persistent named volumes (`siklo_pgdata`, `siklo_redisdata`). Backups and uptime targets are not automated in the repo yet.

---

## 4. Performance, Indexing & Payload Bounds (`NFR-PERF-*`)

### NFR-PERF-001: Database Indexing & Bounded Query Limits
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Composite/partial indexes and FK cascades are maintained canonically in [Database Schema](../architecture/db-schema.md).
  - Bounded query `take` limits: `100` pending payments (`PaymentsRepository`), `50` groups (`GroupsRepository.getUserGroup`, with `20` recent activities per group), `50` activities (`ActivityRepository`), `50` notifications (`NotificationsRepository`), `50` pending invites (`InvitesRepository`).
- **Current Limit:** No cursor/offset pagination yet beyond those `take` caps.

### NFR-PERF-002: Request Body Caps & Client HTTP Timeouts
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Express enforces a uniform `100kb` JSON and URL-encoded body limit across all routes (`apps/api/src/main.ts`).
  - Shared Zod constraints cap S3 object keys (`255` chars), direct S3 upload sizes (`2 MB` avatar, `5 MB` proofs), and AI chat arrays (`30` messages × `20` parts × `2,000` chars).
  - Axios client (`apps/web/src/shared/lib/axios.ts`) sets `timeout: 30000` (30 seconds).

### NFR-PERF-003: Client Caching & WebSocket Transport Efficiency
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `useGetGroup` uses `staleTime: 300,000ms` (5 minutes) and `retry: 1`; `useDashboardData` polls `nearest-due` every `30,000ms`.
  - The single shared `SocketProvider` (`apps/web/src/shared/providers/SocketProvider.tsx`) connects with `transports: ["websocket"]`; `useGroupSocket` and `useNotificationSocket` subscribe to that socket and invalidate targeted TanStack Query keys.

### NFR-PERF-004: Latency & Load Testing
- **Status:** **Not Implemented / Out of Scope**
- **Observed Implemented Controls:**
  - `PrismaService` uses a `pg` pool (`max: 20`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`). No load-test suite or latency monitoring middleware exists in the repo.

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
  - Backend enforces Controller -> Service -> Repository boundaries across the `12` NestJS feature modules (`activity`, `ai`, `auth`, `groups`, `health`, `invites`, `notifications`, `payments`, `token`, `uploads`, `users`, `websocket`) plus `database` and `infrastructure` (`redis`, `rate-limit`, `s3`).
  - Frontend organizes App Router pages (`apps/web/src/app/**`) thinly over feature modules (`apps/web/src/features/**`) and `apps/web/src/shared/**`.

### NFR-MNT-004: Automated Test Baseline & Coverage Governance
- **Status:** **Implemented & Active** (Frontend/Live DB Suites Deferred Post-MVP)
- **Observed Implemented Controls:**
  - Canonical passing test counts (`shared-schemas`, API unit, API E2E) and CI gates are maintained in [Testing Strategy](../engineering/testing-strategy.md).
  - **Current Testing Limits:** `apps/web` has no automated UI test runner yet; live PostgreSQL/Redis integration tests and Jest `coverageThreshold` are not configured.

---

## 6. Usability, Accessibility & Motion (`NFR-UX-*`)

### NFR-UX-001: Responsive Multi-Viewport Layout & Navigation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - Protected workspace (`DashboardClientLayout`, `DashboardSidebar`, `DashboardMobileHeader`, `SidebarMobileDrawer`) adapts between a fixed `w-64` left sidebar on `md:`+ (`>= 768px`) viewports and a sticky `h-[61px]` mobile header + slide-over drawer (`w-72 max-w-[85vw]`) on smaller viewports.
  - Public and workspace grids scale across mobile (`grid-cols-1`), tablet (`sm:`/`md:`), and desktop (`lg:`/`xl:`) breakpoints with `overflow-x-clip` preventing horizontal scrollbars.

### NFR-UX-002: Reduced Motion & Keyboard Accessibility Foundations
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `MotionProvider` (`apps/web/src/shared/motion/MotionProvider.tsx`) wraps the application in `<MotionConfig reducedMotion="user" transition={SIKLO_TRANSITION.base}>`.
  - `apps/web/src/app/globals.css` includes `@media (prefers-reduced-motion: reduce)` resetting `scroll-behavior: auto`, disabling view-transition animations, minimizing `.siklo-progress` transition duration to `0.01ms`, and setting `animation: none !important` on `.siklo-shimmer::after`, `.siklo-spin-arc`, `.siklo-progress-sweep`, `.siklo-ripple`, and `.siklo-error-shake`.
  - Global `*:focus-visible` applies a `2px solid var(--brand-accent)` outline with `2px` offset while suppressing mouse-click focus rings (`*:focus:not(:focus-visible)`).
  - `NotificationSheet` closes on `Escape` keydown; modals use `@base-ui/react` dialog primitives (`apps/web/src/shared/components/ui/dialog.tsx`).

### NFR-UX-003: Theme Polarity, Numeric Legibility & Async Feedback
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `ThemeProvider` (`next-themes`) + `ThemeToggle` switch between `:root` light tokens and `.dark` CSS custom properties in `apps/web/src/app/globals.css`.
  - Monetary figures (`₱`) and cycle counters enforce `font-variant-numeric: tabular-nums lining-nums` via `.siklo-tabular` and `.siklo-metric`.
  - Async state feedback uses `sonner` `<Toaster>` (bottom-right), `ActionStateLabel`, `SikloSpinner`, and domain-specific skeletons (`DashboardSkeleton`, `GroupListSkeleton`, `ChatSkeleton`, `GroupPageLoadingState`).

### NFR-UX-004: Localization & Copy Consistency Targets
- **Status:** **Implemented & Active** (English UI; Multilingual AI Prompt)
- **Observed Implemented Controls:**
  - All UI copy is in English with Philippine Peso (`₱`) formatting (`toLocaleString()`) and Philippine mobile format (`11` digits starting with `09`: `/^09\d{9}$/`).
  - `SIKLO_SYSTEM_PROMPT` instructs the AI assistant to match English, Tagalog, or Taglish.

---

## 7. Operations, Deployment, CI & Observability (`NFR-OPS-*`)

### NFR-OPS-001: Startup Environment Schema Validation
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `AppModule` runs `envSchema.parse(config)` (`apps/api/src/configs/env.schema.ts`) at boot, failing fast if `DATABASE_URL`, `DIRECT_URL`, or `FRONTEND_URL` are invalid URLs, `JWT_ACCESS_TOKEN` is `< 32` chars, or `REDIS_URL` is empty.
  - `superRefine` rejects startup when `NODE_ENV === 'production'` and `GOOGLE_GENERATIVE_AI_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, or `AWS_S3_BUCKET` is missing (all `AWS_*` vars stay optional in `development`/`test`, where `S3Service` throws `503 ServiceUnavailableException` if invoked unconfigured).

### NFR-OPS-002: Containerization, Health Probes & Compose Topology
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `GET /health` verifies PostgreSQL (`SELECT 1`, returning `503` on failure) and pings Redis (`ok` or `degraded`).
  - `apps/api/Dockerfile` and `apps/web/Dockerfile` use multi-stage `node:24-alpine` builds, `pnpm install --frozen-lockfile`, Next.js `BUILD_STANDALONE=true` output, and run as non-root `USER node`.
  - Both `docker-compose.yaml` and `docker-compose.prod.yaml` use `postgres:16-alpine` and `redis:7-alpine`.
  - `docker-compose.prod.yaml` passes all required API env vars plus `AWS_*` vars to `api` (port `3001`, healthcheck polling `http://127.0.0.1:3001/health` every `30s`) and `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_WEBSOCKET_URL` / `NEXT_PUBLIC_S3_ORIGIN` build args to `web` (port `3000`).
- **Real Remaining Gap:** `docker-compose.prod.yaml` does not forward `TRUST_PROXY` to `api`, so reverse-proxied deployments default to `0` unless injected externally. Production hosting/TLS proxy choice is also outside the repo.

### NFR-OPS-003: Continuous Integration Pipeline
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `.github/workflows/ci.yml` triggers on `push` (`master`, `features/*`) and `pull_request` (`master`), running on `ubuntu-latest` with Node `24` and pnpm cache: `build` (`shared:build`, `shared-schemas test`, `prisma generate`, `web:lint`, `web:build`, API `eslint`, API unit tests, API `test:e2e`, `api:build`) plus `migration-check` (`postgres:16-alpine` `prisma validate` + `prisma migrate deploy`). See [Testing Strategy](../engineering/testing-strategy.md).

### NFR-OPS-004: Request Tracing & Server Error Logging
- **Status:** **Implemented & Active**
- **Observed Implemented Controls:**
  - `HttpExceptionFilter` attaches `requestId` (validated client `x-request-id` or generated UUID) to every error JSON payload and logs `Unhandled request failure <requestId> on <METHOD> <path>` with stack trace on HTTP `500`.
  - NestJS `Logger` records Redis startup/connection errors, rate-limiter fallbacks, and WebSocket room join/rejection events.

### NFR-OPS-005: Database Migrations
- **Status:** **Implemented & Active** (CI verified; prod run step manual)
- **Observed Implemented Controls:**
  - Schema changes are versioned as ordered Prisma SQL migrations under `apps/api/prisma/migrations/` (canonical count and history in [Database Schema](../architecture/db-schema.md#7-migration-history-summary-36-migrations)), validated by CI `migration-check`.
- **Current Limit:** `docker-compose.prod.yaml` runs a one-shot `migrate` service (`target: builder`, uncommitted `2026-12-20`) before `api` starts; the `apps/api/Dockerfile` runner image itself does not invoke `prisma migrate deploy`.
