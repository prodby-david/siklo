# Architecture Decision Records (ADRs)

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `.github/workflows/ci.yml`, `apps/api/prisma/schema.prisma`, `apps/api/prisma.config.ts`, `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`, `apps/api/src/main.ts`, `apps/api/src/app.module.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/database/prisma.service.ts`, `apps/api/src/infrastructure/redis/redis.service.ts`, `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`, `apps/api/src/infrastructure/s3/s3.service.ts`, `apps/api/src/modules/auth/*`, `apps/api/src/modules/token/*`, `apps/api/src/modules/users/*`, `apps/api/src/modules/groups/**`, `apps/api/src/modules/payments/**`, `apps/api/src/modules/ai/*`, `apps/api/src/modules/websocket/*`, `apps/web/src/shared/constants/financial-workflow.constants.ts`, `apps/web/src/features/auth/forgot-password/**`, `apps/web/src/features/groups/hooks/useCreateGroupController.ts`, `apps/web/src/features/groups/components/forms/GroupPaymentMethodSelector.tsx`, `apps/web/src/features/payments/hooks/useReceiptImageUpload.ts`, `apps/web/src/features/settings/components/AvatarUploader.tsx`, `packages/shared-schemas/src/**` |
| **Related Docs** | [Docs Index](../README.md), [Architecture Overview](../architecture/architecture.md), [System Design](../architecture/system-design.md), [Database Schema](../architecture/db-schema.md), [API Design](../architecture/api-design.md), [Security Architecture](../architecture/security.md), [PRD](../product/prd.md), [MVP Scope](../product/mvp-scope.md), [Coding Standard](./coding-standard.md), [Testing Strategy](./testing-strategy.md), [Known Issues](../project-management/known-issues.md) |

---

## ADR Index

| ID | Title | Status | Primary Impacted Areas |
| --- | --- | --- | --- |
| [ADR-001](#adr-001-non-custodial-shared-ledger-model-0-platform-cuts-and-4-stage-lifecycle) | Non-Custodial Shared Ledger Model (0% Platform Cuts and 4-Stage Lifecycle) | Accepted (Active) | Product model, `Payment`, `Round`, `Group` |
| [ADR-002](#adr-002-pnpm-monorepo-with-shared-sikloshared-schemas-zod-v4) | pnpm Monorepo with Shared `@siklo/shared-schemas` (Zod v4) | Accepted (Active) | `packages/shared-schemas`, `apps/api`, `apps/web`, CI |
| [ADR-003](#adr-003-httponly-cookie-jwt-with-database-sessionversion-no-refresh-token-table) | HttpOnly Cookie JWT with Database `sessionVersion` (No Refresh Token Table) | Accepted (Active) | `auth`, `token`, `users`, `JwtAuthGuard`, `WebsocketGateway`, `main.ts` |
| [ADR-004](#adr-004-prisma-7-prismaadapter-pg-direct_url-and-postgresql-row-locking) | Prisma 7 (`@prisma/adapter-pg`, `DIRECT_URL`) and PostgreSQL Row Locking | Accepted (Active) | `PrismaService`, `prisma.config.ts`, repositories, migrations |
| [ADR-005](#adr-005-redis-backed-rate-limiting-and-socketio-room-based-real-time-sync) | Redis-Backed Rate Limiting and Socket.IO Room-Based Real-Time Sync | Accepted (Active) | `RedisService`, `RateLimitService`, `WebsocketGateway`, frontend sockets |
| [ADR-006](#adr-006-cash-first-onboarding-and-organizer-payment-account-gating-for-digital-channels) | Cash-First Onboarding and Organizer Payment-Account Gating for Digital Channels | Accepted (Active) | `createGroupSchema`, `has-usable-payment-account.ts`, group creation UI/API |
| [ADR-007](#adr-007-modular-service-decomposition-groups--and-payments--sub-services) | Modular Service Decomposition (`groups-*` and `payments-*` Sub-Services) | Accepted (Active) | `GroupsModule`, `PaymentsModule` |
| [ADR-008](#adr-008-manual-support-assisted-account-recovery-forgot-password) | Manual Support-Assisted Account Recovery (`/forgot-password`) | Accepted (Intentional MVP Boundary) | `apps/web/src/features/auth/forgot-password/` |
| [ADR-009](#adr-009-environment-switched-ai-provider-dev-ollama-vs-prod-google-gemini-premium-gated) | Environment-Switched AI Provider (Dev Ollama vs Prod Google Gemini, Premium-Gated) | Accepted (Active) | `AiModule`, `AiService`, `AiToolRegistry`, `env.schema.ts`, `/chat` |
| [ADR-010](#adr-010-base64-json-proof-payloads-4-route-8-mb-allowlist-with-parked-s3-service) | Base64 JSON Proof Payloads (`4`-Route `8mb` Allowlist) with Parked S3 Service | Accepted (Active MVP; S3 Parked Post-MVP) | `main.ts`, `identifier.schema.ts`, `useReceiptImageUpload.ts`, `S3Service` |

---

## ADR-001: Non-Custodial Shared Ledger Model (0% Platform Cuts and 4-Stage Lifecycle)

- **Status:** Accepted (Active)
- **Context:** Traditional Filipino *Paluwagan* (rotating savings and credit association) groups rely on direct peer-to-peer transfers (cash, GCash, Maya, or bank transfer) coordinated by a trusted `Organizer`. Holding user funds inside Siklo would introduce custodial compliance, payment-gateway settlement fees, and escrow liability.
- **Decision:** Model Siklo strictly as a **non-custodial shared ledger** with **0% platform cuts** on payout pools, coordinated through an intentional 4-stage financial lifecycle:
  1. `Payment Submitted` (`Payment.status = PENDING`): Member transfers funds outside Siklo and submits reference/proof (`Payment`). Participating organizers record contributions directly as `VERIFIED` via `PaymentVerificationSource.ORGANIZER_SELF_ATTESTED`.
  2. `Payment Verified` (`PaymentStatus.VERIFIED` / `REJECTED`): Organizer confirms actual receipt off-platform and approves (`ORGANIZER_APPROVED`) or rejects with `rejectionReason` (allowing member resubmission).
  3. `Payout Recorded` (`RoundStatus.DISBURSED`): Once every member in the round has a `VERIFIED` payment, the organizer transfers the pooled lump sum off-platform to the turn `Beneficiary` and logs the disbursement channel (plus reference number and proof, required for digital channels and optional for cash) on `Round`.
  4. `Payout Confirmed` (`RoundStatus.RECEIVED`): The beneficiary confirms receipt to close the turn and advance to the next round (or emit `CYCLE_CLOSED` after the final turn); participating organizers transparently self-confirm on their own turn.
  - Non-participating organizers (`isOrganizerParticipating = false`) MUST disclose a positive one-time `organizerFeeAmount` upfront (`createGroupSchema`), enforced server-side on each member's first verified payment (`PaymentsSubmissionService`).
- **Verified Evidence Paths:**
  - `apps/web/src/shared/constants/financial-workflow.constants.ts` (`FINANCIAL_LIFECYCLE_STAGES`, `NON_CUSTODIAL_BOUNDARY`)
  - `apps/api/prisma/schema.prisma` (`Group`, `Round`, `Payment`, `PaymentStatus`, `PaymentVerificationSource`, `RoundStatus`)
  - `apps/api/src/modules/payments/services/payments-submission.service.ts` (`submitPayment`, `verifyPayment`, `rejectPayment`)
  - `apps/api/src/modules/payments/services/payments-payout.service.ts` (`disbursePayout`, `confirmPayoutReceipt`)
  - `packages/shared-schemas/src/groups/create-group.schema.ts` (`validateOrganizerFee`)
- **Consequences:**
  - *Positive:* Zero money custody risk, zero platform cuts, and full transparency on organizer fees and self-attestations.
  - *Negative:* Ledger accuracy depends on human attestation and receipt proof uploads; Siklo cannot programmatically reverse off-platform transfers.
- **Revisit Triggers:** Only if Siklo explicitly moves post-MVP toward regulated payment-gateway integration or licensed escrow accounts.

---

## ADR-002: pnpm Monorepo with Shared `@siklo/shared-schemas` (Zod v4)

- **Status:** Accepted (Active)
- **Context:** Both `apps/web` (Next.js `16.4.5`, React Hook Form) and `apps/api` (NestJS `11.0.1`, `ZodValidationPipe`) validate identical domain payloads and compute identical late-penalty and payment-account rules. Maintaining separate frontend validators and backend DTO classes invites drift.
- **Decision:** Structure Siklo as a `pnpm@12.4.2` workspace (`apps/*`, `packages/*`) with `@siklo/shared-schemas` (`workspace:*`, Zod `^4.0.0` / `^4.4.3`) as the shared contract package, compiled to ESM (`./dist/index.js` + `.d.ts`) via `pnpm shared:build` before building `apps/web` or `apps/api`. Export schemas, TypeScript DTO types, enums, subscription/group limit constants (`SUBSCRIPTION_PLAN_LIMITS`, `GROUP_RULE_LIMITS`), and pure calculation/account helpers from `packages/shared-schemas/src/index.ts`.
- **Verified Evidence Paths:**
  - `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`
  - `packages/shared-schemas/package.json`, `packages/shared-schemas/tsconfig.json`, `packages/shared-schemas/src/index.ts`
  - `packages/shared-schemas/src/constants/subscription-plan.constants.ts`
  - `packages/shared-schemas/src/common/penalty-calculator.ts`, `packages/shared-schemas/src/common/group-completion.ts`
  - `packages/shared-schemas/src/ai/chat-message.schema.ts`
  - `apps/api/src/commons/pipes/zod-validation.pipe.ts`
  - `.github/workflows/ci.yml`
- **Consequences:**
  - *Positive:* Guarantees matching validation limits, error messages, completion logic, and math across client forms and API pipes (`chatRequestSchema` and `computeGroupCompletion` are now centralized; `date-fns` was replaced with `Intl.RelativeTimeFormat`).
  - *Negative:* Requires running `pnpm shared:build` after schema changes and strict `.js` extensions on relative imports inside `packages/shared-schemas/src/` (plus Jest `moduleNameMapper` and `resolvePackageJsonExports: false` overrides in `apps/api`).
- **Revisit Triggers:** If services split into multiple repositories or polyglot runtimes requiring OpenAPI/JSON Schema code generation instead of TypeScript workspace imports.

---

## ADR-003: HttpOnly Cookie JWT with Database `sessionVersion` (No Refresh Token Table)

- **Status:** Accepted (Active)
- **Context:** Siklo needs browser-safe authentication across Next.js App Router pages, NestJS REST routes, and Socket.IO WebSockets, with immediate session revocation on sign-out or password change, without exposing tokens to `localStorage` or maintaining a refresh-token table.
- **Decision:** Issue a single 1-day (`expiresIn: '1d'`) JWT signed with `JWT_ACCESS_TOKEN` containing `{ sub, sessionVersion }`, delivered via an `HttpOnly` cookie named `access_token` (`maxAge: 86_400_000`, `secure: isProduction`, `sameSite: isProduction ? 'none' : 'lax'`, `path: '/'`). Validate both JWT signature/expiry and `user.sessionVersion === payload.sessionVersion` against PostgreSQL on every protected HTTP request (`JwtAuthGuard`) and WebSocket handshake (`WebsocketGateway`). Increment `User.sessionVersion` and disconnect active user sockets on `POST /auth/signout`, `PATCH /users/me/password`, and email changes via `PATCH /users/me/profile`. Pair with `FRONTEND_URL` Origin validation on all unsafe HTTP methods (`configureApp`) and Socket.IO `allowRequest` (`WebsocketGateway`) to mitigate CSRF.
- **Verified Evidence Paths:**
  - `apps/api/src/modules/auth/auth.constants.ts` (`ACCESS_TOKEN_MAX_AGE_MS`, `getAccessTokenCookieOptions`)
  - `apps/api/src/modules/auth/auth.controller.ts`, `apps/api/src/modules/auth/auth.service.ts`, `apps/api/src/modules/auth/auth.repository.ts`
  - `apps/api/src/modules/token/token.module.ts`, `apps/api/src/modules/token/token.service.ts`
  - `apps/api/src/commons/guards/jwt-auth.guard.ts`
  - `apps/api/src/modules/users/users.service.ts` (`changeUserPassword`), `apps/api/src/modules/users/users.repository.ts`
  - `apps/api/src/main.ts` (`configureApp` CORS & Origin check)
  - `apps/api/src/modules/websocket/websocket.gateway.ts`
- **Consequences:**
  - *Positive:* Protects tokens from XSS via `HttpOnly`, provides immediate global logout/password-change/email-change invalidation without a `RefreshToken` table, and covers both REST and Socket.IO handshakes.
  - *Negative:* Every guarded HTTP request executes a `User.findUnique` (`sessionVersion`) query; production `sameSite: 'none'` relies strictly on HTTPS + Origin header enforcement; fixed 24-hour session lifetime with no silent refresh rotation.
- **Revisit Triggers:** If non-browser mobile clients require bearer/refresh tokens, or if sliding sessions / per-device session management are needed.

---

## ADR-004: Prisma 7 (`@prisma/adapter-pg`, `DIRECT_URL`) and PostgreSQL Row Locking

- **Status:** Accepted (Active)
- **Context:** Group capacity (`maxMembers`, `GROUP_RULE_LIMITS`, `SUBSCRIPTION_PLAN_LIMITS`), unique turn slot assignments (`@@unique([groupId, position])`), invite transitions, payment verifications, and round disbursements are vulnerable to race conditions under concurrent requests. Additionally, Prisma 7 requires driver-adapter configuration and separates pooled runtime connections from direct migration connections.
- **Decision:**
  - Configure Prisma `^7.8.0` with `PrismaPg` (`@prisma/adapter-pg`, `max: 20`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`) using `DATABASE_URL` in `PrismaService`, and configure `apps/api/prisma.config.ts` to run migrations via `DIRECT_URL` (`35` migrations; see [Database Schema](../architecture/db-schema.md) for the authoritative migration, cascade, and `CHECK` constraint list).
  - Wrap high-contention group and invite mutations in `prisma.$transaction` with consistent `User -> Group` pessimistic row lock ordering (`FOR UPDATE`), and use conditional `updateMany` checks on `PaymentStatus`, `InviteStatus`, `RoundStatus`, and `sessionVersion` transitions so concurrent conflicts reject cleanly with `409 Conflict`.
- **Verified Evidence Paths:**
  - `apps/api/prisma/schema.prisma`, `apps/api/prisma.config.ts`
  - `apps/api/src/database/prisma.service.ts`
  - `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`
  - `apps/api/src/modules/groups/groups.repository.ts` (`lockGroupForUpdate`, `lockUserForUpdate`)
  - `apps/api/src/modules/invites/invites.repository.ts` (`lockGroupForUpdate`, `acceptPendingInvite`, `declinePendingInvite`)
  - `apps/api/src/modules/payments/payments.repository.ts` (`updatePaymentStatusVerified`, `updatePaymentStatusRejected`, `transitionRoundStatus`)
- **Consequences:**
  - *Positive:* Prevents duplicate slot claims, plan-limit bypasses, out-of-order round disbursements, and double-verification races; enforces monetary non-negativity and `totalAmount` equality in PostgreSQL itself.
  - *Negative:* Serializes concurrent write transactions targeting the same `Group` or `User` row; Prisma client is generated to custom CJS path `apps/api/src/generated/prisma`.
- **Revisit Triggers:** If multi-region database scaling or high-concurrency locking contention requires queuing or optimistic concurrency tokens.

---

## ADR-005: Redis-Backed Rate Limiting and Socket.IO Room-Based Real-Time Sync

- **Status:** Accepted (Active)
- **Context:** Authentication, password changes, and AI chat endpoints require brute-force and abuse limits that survive API restarts, while active group ledgers and notification drawers must update immediately on activity or notification events without aggressive polling.
- **Decision:**
  - Use `ioredis` (`RedisService`, `enableOfflineQueue: false`, `connectTimeout: 3000`) + config-driven `rate-limiter-flexible` pairs (`RateLimiterRedis` with `rejectIfRedisNotReady: true` + `RateLimiterMemory` fallback) in `RateLimitService` (`12` buckets; see [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback)).
  - Use Socket.IO (`WebsocketGateway`, `WebsocketService`) behind a single shared frontend `SocketProvider` with authenticated cookie handshakes, JWT `exp` auto-disconnect timers, production `Origin` enforcement, `user_<userId>` and `<groupId>` rooms, and post-commit broadcasts (`activity.created`, `notification.created`).
- **Verified Evidence Paths:**
  - `apps/api/src/infrastructure/redis/redis.service.ts`
  - `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`
  - `apps/api/src/modules/health/health.controller.ts`
  - `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/api/src/modules/websocket/websocket.service.ts`
  - `apps/web/src/shared/providers/SocketProvider.tsx`
  - `apps/web/src/features/groups/hooks/useGroupSocket.ts`, `apps/web/src/features/notifications/hooks/useNotificationSocket.ts`
- **Consequences:**
  - *Positive:* Distributed rate-limit counters in Redis with per-node in-memory fallback during outages; single WebSocket connection per authenticated tab; instant eviction before post-removal broadcast.
  - *Negative:* `RateLimiterMemory` fallback limits are per-instance while Redis is offline; `WebsocketGateway` uses the default single-node in-memory Socket.IO adapter until `@socket.io/redis-adapter` is needed for horizontal scaling.
- **Revisit Triggers:** Before scaling `apps/api` to multiple replicas (add Redis Socket.IO adapter) or if threat requirements demand fail-closed rate limiting on auth routes.

---

## ADR-006: Cash-First Onboarding and Organizer Payment-Account Gating for Digital Channels

- **Status:** Accepted (Active)
- **Context:** Requiring users to register GCash, Maya, or bank account numbers before creating a *Paluwagan* group blocked cash-only community groups from onboarding, yet allowing digital channels (`E_WALLET`, `BANK_TRANSFER`) without saved organizer receiving details leaves members without payment instructions.
- **Decision:**
  - Default group creation to cash-first (`allowedPaymentMethods: ["CASH"]` in `createGroupBaseSchema`), letting organizers create and run cash groups immediately without configuring `User.paymentAccounts`.
  - Pre-select configured digital methods alongside `CASH` via `getDefaultAllowedPaymentMethods`, disable unconfigured online methods in `GroupPaymentMethodSelector` with a deep link to `/settings?tab=payments`, and enforce matching `User.paymentAccounts` server-side in `GroupsCoreService.assertAllowedMethodsConfigured` (via `getMissingPaymentMethods`) on both create and update.
  - When digital channels (`E_WALLET` or `BANK_TRANSFER`) are selected for member payment submissions or organizer disbursements, require a minimum 3-character `referenceNumber` and `proofUrl` (`validateDigitalTransferProof`), whereas `CASH` allows proof-optional recording.
- **Verified Evidence Paths:**
  - `packages/shared-schemas/src/groups/create-group.schema.ts`
  - `packages/shared-schemas/src/common/has-usable-payment-account.ts`
  - `packages/shared-schemas/src/common/payment-proof.validation.ts`
  - `packages/shared-schemas/src/users/payment-accounts.schema.ts`
  - `apps/api/src/modules/groups/services/groups-core.service.ts` (`assertAllowedMethodsConfigured`)
  - `apps/web/src/features/groups/hooks/useCreateGroupController.ts`
  - `apps/web/src/features/groups/components/forms/GroupPaymentMethodSelector.tsx`
- **Consequences:**
  - *Positive:* Removes digital-setup friction for cash-based groups while preventing broken digital payment workflows and maintaining mandatory proof trails for online transfers.
  - *Negative:* Organizers wanting online transfers later must configure `User.paymentAccounts` in Settings and update unstarted group channels before cycle start.
- **Revisit Triggers:** If digital channels become mandatory for all groups or external payout account verification is introduced.

---

## ADR-007: Modular Service Decomposition (`groups-*` and `payments-*` Sub-Services)

- **Status:** Accepted (Active)
- **Context:** As *Paluwagan* domain rules grew (plan gating, cycle start, slot selection, member removal, payment submission/verification/rejection, organizer fees, payout disbursement/receipt confirmation, nearest-due scheduling), monolithic `GroupsService` and `PaymentsService` classes became overly large and difficult to test in isolation.
- **Decision:** Split `GroupsModule` into `GroupsCoreService`, `GroupsCycleService`, `GroupsMembersService`, and `GroupsTurnsService` sharing `GroupsRepository` (plus AI tool `prepareGroupCreationTool`), and split `PaymentsModule` into `PaymentsSubmissionService`, `PaymentsScheduleService` (merging the former thin `PaymentsManagementService`), and `PaymentsPayoutService` sharing `PaymentsRepository` and pure selector `selectCurrentCollectionRound`, keeping `GroupsController` and `PaymentsController` as thin HTTP routers.
- **Verified Evidence Paths:**
  - `apps/api/src/modules/groups/groups.module.ts`, `groups.controller.ts`, `groups.repository.ts`, `services/groups-core.service.ts`, `services/groups-cycle.service.ts`, `services/groups-members.service.ts`, `services/groups-turns.service.ts`
  - `apps/api/src/modules/payments/payments.module.ts`, `payments.controller.ts`, `payments.repository.ts`, `services/payments-submission.service.ts`, `services/payments-schedule.service.ts`, `services/payments-payout.service.ts`, `utils/selectCurrentCollectionRound.ts`
- **Consequences:**
  - *Positive:* Narrower responsibilities, cleaner constructor dependencies, and dedicated `groups-cycle.service.spec.ts` / `selectCurrentCollectionRound.spec.ts` unit tests.
  - *Negative:* `payments.service.spec.ts` still aggregates tests for payment sub-services into one spec file rather than matching per-service files.
- **Revisit Triggers:** If cross-service dependencies create circular NestJS DI loops requiring an explicit domain event bus or module split.

---

## ADR-008: Manual Support-Assisted Account Recovery (`/forgot-password`)

- **Status:** Accepted (Intentional MVP Boundary)
- **Context:** Self-service password reset links require authenticated transactional email delivery, time-limited single-use reset tokens, and email-enumeration/rate-limit hardening. Currently, `apps/api/src/` contains no active email-sending integration.
- **Decision:** Intentionally operate `/forgot-password` as a **manual support-assisted recovery** flow directing users to contact `support@siklo.ph` from their registered email address (`ForgotPasswordCard`, `ForgotPasswordForm`), preserving existing group ledgers and cycle schedules without exposing unhardened token-reset endpoints.
- **Verified Evidence Paths:**
  - `apps/web/src/app/forgot-password/page.tsx`
  - `apps/web/src/features/auth/forgot-password/ui/ForgotPasswordCard.tsx`
  - `apps/web/src/features/auth/forgot-password/components/ForgotPasswordForm.tsx`
- **Consequences:**
  - *Positive:* Prevents shipping incomplete or insecure password-reset flows in MVP while giving users an explicit, supported recovery path.
  - *Negative:* Requires manual operator intervention for forgotten passwords until post-MVP email automation is prioritized.
- **Revisit Triggers:** When automated transactional email delivery and operator workload targets justify self-service token recovery post-MVP.

---

## ADR-009: Environment-Switched AI Provider (Dev Ollama vs Prod Google Gemini, Premium-Gated)

- **Status:** Accepted (Active)
- **Context:** Siklo includes a conversational *Paluwagan* planning and group-drafting assistant (`/chat`) powered by the Vercel AI SDK (`ai` `^7.0.19`). Running cloud LLM inference during local development incurs API costs and requires external keys, whereas production requires reliable hosted inference without local Ollama daemons.
- **Decision:**
  - Switch LLM providers in `AiService.getModel()` based on `NODE_ENV`: use `@ai-sdk/google` (`gemini-2.0-flash`, enforced at boot by `GOOGLE_GENERATIVE_AI_API_KEY` in `envSchema`) when `NODE_ENV === 'production'`, and lazily import `ollama-ai-provider-v2` (classified as a `devDependency`) via `await import('ollama-ai-provider-v2')` (`http://localhost:11434/api`, model `qwen3:4b`) in non-production (`development` / `test`).
  - Enforce `SubscriptionPlan.PREMIUM` **before** consuming `aiChat` rate-limit points, cap output (`maxOutputTokens: 1024`) and duration (`AbortSignal.timeout(25_000)`), map upstream `429` to `TooManyRequestsException(60)` and other errors to `503 ServiceUnavailableException`. Restrict AI tool execution (`AiToolRegistry`) to non-mutating `prepareGroupCreationTool`.
- **Verified Evidence Paths:**
  - `apps/api/src/modules/ai/ai.service.ts` (`getModel`, `handleMessage`)
  - `apps/api/src/modules/ai/ai.controller.ts`, `ai.module.ts`, `registry/ai-tools.registry.ts`
  - `packages/shared-schemas/src/ai/chat-message.schema.ts`
  - `apps/api/src/modules/groups/ai/create-group.tool.ts`
  - `apps/api/src/configs/env.schema.ts`
  - `apps/web/src/features/chat/hooks/useChatUI.ts`, `apps/web/src/features/groups/utils/groupDraftStorage.ts`
  - `apps/web/src/shared/constants/subscription-plan.constants.ts`
- **Consequences:**
  - *Positive:* Zero cloud LLM spend during local development; production `--prod` installs stay lean without Ollama; safe human-in-the-loop draft handoff to `/group/create`.
  - *Negative:* Local developers testing `/chat` must install dev deps and run Ollama with `qwen3:4b`; because `PRO`/`PREMIUM` billing checkout is still marked `Coming Soon`, only manually upgraded DB users can access `/chat` in production today.
- **Revisit Triggers:** When paid `PREMIUM` subscriptions launch, when model selection moves to explicit env config (`AI_MODEL` / `OLLAMA_BASE_URL`), or if additional AI tools are introduced.

---

## ADR-010: Direct-to-S3 Presigned Uploads (`{resources}/{userId}/{category}/{uuid}.{ext}`) & Uniform `100kb` JSON Limit

- **Status:** Accepted (Active — upgraded from MVP inline base64 payloads on `2026-12-22`)
- **Context:** Storing `8mb` base64 images inline in PostgreSQL `TEXT` columns inflates database storage, backups, and API payloads. `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` were already installed with `S3Service`.
- **Decision:**
  - Use `S3Service` (`requestChecksumCalculation: 'WHEN_REQUIRED'`, `300s` presigned `PUT`/`GET` URLs) + `@Global()` `UploadsModule` (`POST /uploads/presign`, `'upload-write'` rate limit) minting server-owned keys in the format `{resources}/{userId}/{category}/{unique_uuid}.{file_extension}`.
  - Keep client `<canvas>` EXIF stripping (`Blob` upload-on-submit via `uploadImageToS3.ts` with per-`Blob` retry cache), validate every uploaded object on S3 (`HeadObject` existence/size/MIME + 12-byte range magic-byte check with invalid-object auto-delete) before `$transaction`, delete replaced/removed keys post-commit, and sign download URLs on reads **after** peer redaction.
  - Reuse existing nullable `String?` columns (`User.avatarUrl`, `Payment.proofUrl`, `Payment.rejectionProofUrl`, `Round.disbursementProofUrl`) with zero Prisma migration, retire the `8mb` `LARGE_BODY_ROUTES` allowlist so all routes share `100kb`, require `AWS_*` in `production`, and allow `NEXT_PUBLIC_S3_ORIGIN` in web CSP `img-src` + `connect-src`.
- **Verified Evidence Paths:**
  - `apps/api/src/infrastructure/s3/s3.service.ts`
  - `apps/api/src/modules/uploads/` (`uploads.module.ts`, `uploads.controller.ts`, `uploads.service.ts`)
  - `packages/shared-schemas/src/uploads/upload.schema.ts`, `common/identifier.schema.ts`
  - `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`
  - `apps/web/src/shared/utils/uploadImageToS3.ts`, `apps/web/next.config.ts`
- **Consequences:**
  - *Positive:* Keeps binary files out of PostgreSQL and API memory, enforces uniform `100kb` JSON ceilings, verifies real magic bytes on S3, and prevents orphaned uploads on modal Cancel.
  - *Negative:* Requires configuring a private S3 bucket (CORS + IAM) and `AWS_*` / `NEXT_PUBLIC_S3_ORIGIN` env vars; short-lived signed avatar URLs rotate across `GET /groups` polls until optional CDN caching is added.
- **Revisit Triggers:** If avatar caching bandwidth warrants CloudFront or if an S3-compatible custom endpoint (e.g., R2/MinIO) is needed.

---

## Blank ADR Template

Copy this template to propose a new Architecture Decision Record (`ADR-011+`) in `docs/engineering/decisions.md`:

```markdown
## ADR-XXX: <Concise Decision Title>

- **Status:** Proposed | Accepted | Superseded by ADR-YYY
- **Context:** <Problem statement, constraints, and technical forces verified in the repo.>
- **Decision:** <Concrete architectural choice made and key rules/boundaries.>
- **Verified Evidence Paths:**
  - `<repo-relative/path/to/file.ts>` (`SymbolName`)
- **Consequences:**
  - *Positive:* <Expected benefits.>
  - *Negative:* <Trade-offs, operational costs, or follow-up work required.>
- **Revisit Triggers:** <Conditions or metrics that invalidate this decision.>
```
