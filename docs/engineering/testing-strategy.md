# Testing Strategy & Automated Test Inventory

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `.github/workflows/ci.yml`, `package.json`, `apps/api/package.json`, `apps/api/test/jest-e2e.json`, `apps/api/test/app.e2e-spec.ts`, `apps/web/package.json`, `packages/shared-schemas/package.json`, `packages/shared-schemas/test/schemas.test.mjs`, and all `36` `apps/api/src/**/*.spec.ts` files |
| **Related Docs** | [Docs Index](../README.md), [Coding Standard](./coding-standard.md), [Architecture Decision Records](./decisions.md), [Acceptance Criteria](../requirements/acceptance-criteria.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Known Issues](../project-management/known-issues.md), [Backlog](../project-management/backlog.md) |

---

## 1. Verified Baseline Summary

Automated verification results executed directly against the current working tree:

| Check | Command | Outcome | Notes |
| --- | --- | --- | --- |
| API Unit Tests (Jest) | `pnpm --filter api test` | **Passed (`36/36` suites, `175/175` tests)** | All Prisma/Redis/external SDK dependencies mocked in unit specs; boilerplate excluded from `collectCoverageFrom` |
| API E2E / HTTP Integration | `pnpm --filter api test:e2e` | **Passed (`1/1` suite, `9/9` tests)** | Runs `apps/api/test/app.e2e-spec.ts` with mocked `PrismaService` & `RedisService` in CI |
| Shared Schemas Unit Tests | `pnpm --filter shared-schemas test` | **Passed (`8/8` suites, `21/21` tests)** | Runs `node --test test/*.test.mjs` against compiled `dist/` in CI |
| CI Postgres Migrations | `pnpm --filter api exec prisma migrate deploy` | **Configured in CI (`migration-check` job)** | Runs against `postgres:16-alpine` service container in `.github/workflows/ci.yml` (`35` migrations) |
| API ESLint & Prettier | `pnpm --filter api exec eslint "src/**/*.ts" "test/**/*.ts"` | **Passed (exit `0`)** | Run in CI with `@typescript-eslint/no-explicit-any: 'warn'` |
| Web ESLint & TypeScript | `pnpm web:lint`, `pnpm --filter web exec tsc --noEmit`, `pnpm web:build` | **Passed (exit `0`)** | `web:lint` & `web:build` run in CI |
| Frontend Automated Tests | N/A | **Deferred (`Post-MVP`)** | `apps/web/package.json` has no component/browser test runner yet |
| Minimum Coverage Threshold | `pnpm --filter api test:cov` | **[TBD — Owner Decision Required]** | No `coverageThreshold` configured in `apps/api/package.json` |

---

## 2. Current Automated Test Inventory

### 2.1 API Jest Unit Test Suites (`36` Files, `175` Tests)

All `36` unit spec files reside under `apps/api/src/` (`testRegex: ".*\\.spec\\.ts$"` in `apps/api/package.json`).

#### Added Since Stabilization Baseline (Audit Phases 1–4 + Pre-Commit Gap Closure)
- `apps/api/src/infrastructure/redis/redis.service.spec.ts` — Redis connection/disconnect/startup-outage handling.
- `apps/api/src/modules/groups/services/groups-cycle.service.spec.ts` — Cycle start, round generation, `PENDING` invite cancellation, and `RANDOM` repositioning.
- `apps/api/src/modules/groups/groups.controller.spec.ts` — Routing & delegation across `GroupsCoreService`, `GroupsCycleService`, `GroupsMembersService`, and `GroupsTurnsService`.
- `apps/api/src/modules/payments/payments.controller.spec.ts` — Routing & delegation across `PaymentsSubmissionService`, `PaymentsScheduleService`, and `PaymentsPayoutService`.
- `apps/api/src/modules/payments/utils/selectCurrentCollectionRound.spec.ts` — Pure active-collection-round selector.
- `apps/api/src/modules/auth/auth.controller.spec.ts`, `users/users.controller.spec.ts`, `invites/invites.controller.spec.ts`, and `commons/guards/rate-limit.guard.spec.ts` — Controller cookie/validation/guard/rate-limit behavior.
- `apps/api/src/modules/groups/services/groups-core.service.spec.ts` — Expanded with participating `3`-group cap (`ConflictException`), completed-group exemption, and manager-only exemption tests.
- `packages/shared-schemas/test/schemas.test.mjs` — `8` suites (`21` tests) covering `createGroupSchema`, `updateGroupSchema`, `sendAnnouncementSchema`, `createUserSchema` / `userProfileSettingSchema` (including `contactNumber` `/^09\d{9}$/`), raster magic bytes, payment/penalty helpers (UTC `23:59:59.999Z`), `chatRequestSchema`, `computeGroupCompletion`, and `paymentAccountDetailsSchema` (`/^\d{7,15}$/` bank, `/^09\d{9}$/` e-wallet).
- Deleted spec files for removed code: `computeGroupCompletion.spec.ts` (moved to `packages/shared-schemas/test/schemas.test.mjs`) and `uploads.*.spec.ts` (`UploadsModule` removed).

*(Remaining unit specs under `apps/api/src/` are listed below for module reference; run `pnpm --filter api test` for live suite-by-suite timing and totals.)*

#### Commons & Cross-Cutting (`5` suites, `19` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/commons/guards/jwt-auth.guard.spec.ts` | 6 | Valid `sessionVersion`, stale `sessionVersion` rejection (`Invalid session`), missing user, invalid/expired JWT (`Invalid token`), DB failure propagation, missing `access_token` cookie |
| `apps/api/src/commons/filters/http-exception.filter.spec.ts` | 6 | Early exit if `headersSent`, `429` `retryAfterSeconds` + `Retry-After` header, `x-request-id` UUID sanitization, Prisma `P2002` -> `409`, Prisma `P2025` -> `404`, exposed Express `413 PayloadTooLargeError` |
| `apps/api/src/commons/pipes/zod-validation.pipe.spec.ts` | 2 | Root-level validation message formatting, nested field-path message prefixing |
| `apps/api/src/commons/utils/computeNextPayoutee.spec.ts` | 3 | First unpaid round recipient selection, multi-cycle advancement, `null` when all rounds completed |
| `apps/api/src/commons/utils/generateInviteCode.spec.ts` | 2 | 12-character uppercase hex format, randomness across calls |

#### Infrastructure (`2` suites, `5` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/infrastructure/rate-limit/rate-limit.service.spec.ts` | 3 | Login quota exhaustion (`TooManyRequestsException`), fail-open on Redis outage during `checkLoginAllowed`/`resetLoginAttempts`, signup/password/AI limiter `RateLimiterRes` rejections |
| `apps/api/src/infrastructure/s3/s3.service.spec.ts` | 2 | Lazy construction without AWS credentials (`ServiceUnavailableException` on use), `ContentLength` passed to `PutObjectCommand` |

#### Auth, Token & Users (`3` suites, `27` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/auth/auth.service.spec.ts` | 12 | Instantiation, `signIn` timing dummy-hash check / invalid password / token issuance, `signOut` missing token / invalid token / `sessionVersion` increment + WS disconnect / optional `WebsocketService`, `generateTokensForUser`, `hashPassword`, `comparePassword` |
| `apps/api/src/modules/token/token.service.spec.ts` | 3 | Instantiation, `generateAccessToken` payload with `sessionVersion`, `verifyAccessToken` |
| `apps/api/src/modules/users/users.service.spec.ts` | 12 | Instantiation, `createUser` conflict & password hashing, `getCurrentUserName`, `updateUserProfile`, `updatePaymentAccounts`, `changeUserPassword` (not found, wrong password, `sessionVersion` increment + WS disconnect), `getUserByEmail` |

#### Groups & AI Tool (`5` suites, `25` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/groups/services/groups-core.service.spec.ts` | 11 | `createGroup` (`startDate: null`, user lock, post-commit broadcast, `FREE` plan limits `10`/`1`, completed-group exemption, participating vs manager-only fee rules), `startGroupCycle` (sparse slot compaction, single `createMany`, batch notifications, organizer/min-3 guards), `getGroupById` peer `paymentAccounts` redaction, `updateGroup` plan/capacity & `P2002`, `deleteGroup` locking/guards, `getUsersGroup` active vs completed check |
| `apps/api/src/modules/groups/services/groups-members.service.spec.ts` | 5 | `joinGroup` / `addMemberToGroupInTx` (3-active-group limit, completed-group exemption, non-participating organizer & invalid invite code guards), `removeMember` (membership deletion, `ACCEPTED` invite cancellation, WS eviction, started-group/non-organizer guards) |
| `apps/api/src/modules/groups/services/groups-turns.service.spec.ts` | 6 | `selectSlot` (non-participating organizer block, idempotent current-slot early return, tx update + `P2002` conflict + post-commit broadcast), `sendAnnouncement` (success, non-organizer block, completed-group block) |
| `apps/api/src/modules/groups/groups.repository.spec.ts` | 2 | `getGroupById` organizer/member filter & single payments include, `getUserGroup` omits `paymentAccounts` and `contactNumber` |
| `apps/api/src/modules/groups/ai/create-group.tool.spec.ts` | 1 | `prepareGroupCreationTool` validates payload with `createGroupSchema` without mutating DB |

#### Invites (`1` suite, `9` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/invites/invites.service.spec.ts` | 9 | `createInvite` (new invite + notification, reopening cancelled/declined invite, self-invite rejection), `acceptInvite` (tx membership + post-commit broadcast, concurrent accept `ConflictException`, capacity/started error propagation, non-recipient `NotFoundException`), `declineInvite` (atomic update, non-pending `ConflictException`) |

#### Payments & Payouts (`3` suites, `19` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/payments/payments.service.spec.ts` | 12 | `verifyPayment`/`rejectPayment` (atomic verify + broadcast + notification, concurrent race `ConflictException`, organizer self-verify block), `submitPayment` (server-side organizer fee enforcement, prior-fee waiver, organizer `ORGANIZER_SELF_ATTESTED`), `disbursePayout` (in-order round check, all-members-verified tx check), `confirmPayoutReceipt` (next-turn batch notifications, `CYCLE_CLOSED` activity + completion notifications), `getPendingPayments` organizer guard, `getNearestUnpaidContribution` member count / null date handling / manager-only groups |
| `apps/api/src/modules/payments/payments.repository.spec.ts` | 3 | `findPendingPaymentsByGroupId` public user field selection (`take: 100`), atomic `updateMany` verification race returning `null`, `findUserActiveGroupsWithMemberships` includes managed groups |
| `apps/api/src/modules/payments/utils/paymentCalculator.spec.ts` | 4 | `calculatePenaltyAmount` grace boundary, rounding (`₱550` at `5%` -> `28`), multi-day multiplication, zero rate/amount |

#### Activity & Notifications (`4` suites, `8` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/activity/activity.service.spec.ts` | 3 | Immediate broadcast when no `tx`, deferred persist when `tx` passed, non-member `ForbiddenException` |
| `apps/api/src/modules/activity/activity.controller.spec.ts` | 1 | `should be defined` instantiation check only |
| `apps/api/src/modules/notifications/notifications.service.spec.ts` | 3 | `markNotificationRead` `NotFoundException` on `0` rows & success count, `createNotificationsMany` per-user WS emissions |
| `apps/api/src/modules/notifications/notifications.controller.spec.ts` | 1 | `should be defined` instantiation check only |

#### AI Assistant, WebSocket & Health (`4` suites)

| Spec File | Verified Scope |
| --- | --- |
| `apps/api/src/modules/ai/ai.controller.spec.ts` | Instantiation & forwarding to `AiService` |
| `apps/api/src/modules/ai/ai.service.spec.ts` | `SubscriptionPlan.PREMIUM`-before-limit gate, lazy Ollama (`qwen3:4b`) vs prod Gemini (`gemini-2.0-flash`), `429`/`503` mapping |
| `apps/api/src/modules/websocket/websocket.gateway.spec.ts` | `afterInit` Origin `allowRequest` (prod missing-Origin block), JWT `exp` expiry timer & `sessionVersion` check, UUID + group membership check on `join-group` / `leave-group` |
| `apps/api/src/modules/health/health.controller.spec.ts` | `ok` DB + Redis, `3s` cache, non-ready fast-path & `1s` timeout `degraded` fallback, `503` when DB fails |

### 2.2 API HTTP Integration ("E2E") Suite (`1` File, `9` Tests)

- **Configuration:** `apps/api/test/jest-e2e.json` (`rootDir: "."`, `testRegex: ".e2e-spec.ts$"`, `testEnvironment: "node"`, `ts-jest` CommonJS override mapping `@siklo/shared-schemas` directly to `packages/shared-schemas/src/index.ts`).
- **Spec:** `apps/api/test/app.e2e-spec.ts` boots `AppModule` + `configureApp(app)` with Supertest and verifies `9` HTTP pipeline behaviors:
  1. `GET /health` returns `200`, `status: 'ok'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and suppresses `X-Powered-By`.
  2. `GET /health` returns `503` with `path: '/health'` on DB failure.
  3. Cross-origin `POST /auth/signin` (`Origin: https://evil.example`) returns `403` (Login CSRF guard).
  4. Cookie-authenticated `POST /auth/signout` without matching `Origin` returns `403`.
  5. Same-origin `POST /auth/signout` increments `sessionVersion`.
  6. Invalid `x-request-id` is replaced with a UUID and query params are stripped from `path` on `400` responses.
  7. `429` responses preserve `retryAfterSeconds` and emit `Retry-After`.
  8. Prisma `P2002` on `contactNumber` maps to `409 Conflict` (`"Contact number is already in use."`).
  9. Selective JSON body limits reject oversized (`150 * 1024`-byte) payloads on `/auth/signin` (`413`) while permitting `>100 KB` payloads on `LARGE_BODY_ROUTES` (`POST /users`).
- **Important limitation:** `app.e2e-spec.ts` overrides `PrismaService` (`prismaMock`) and `RedisService` (`redisMock`) and mocks `cookie`, `ai`, `@ai-sdk/google`, and `ollama-ai-provider-v2`. It does **not** test real PostgreSQL SQL/migrations or live Redis connections.

---

## 3. CI Pipeline Breakdown (`.github/workflows/ci.yml`)

CI triggers on `push` to `master` and `features/*`, and on `pull_request` targeting `master` (`ubuntu-latest`, Node `24`, `pnpm install --frozen-lockfile`):

1. `build` job runs `pnpm shared:build`, `pnpm --filter shared-schemas test`, `prisma generate`, `pnpm web:lint`, `pnpm web:build`, API `eslint`, `pnpm --filter api test` (`36` suites / `175` tests), `pnpm --filter api test:e2e` (`1` suite / `9` tests), and `pnpm api:build`.
2. `migration-check` job starts a `postgres:16-alpine` service container and runs `pnpm --filter api exec prisma validate` + `pnpm --filter api exec prisma migrate deploy`.

### Remaining Testing Backlog (Deferred Post-MVP)

- Frontend unit/component tests (`apps/web`) via Vitest + React Testing Library and browser E2E smoke tests (`Playwright`).
- Live PostgreSQL + Redis integration test suite exercising `FOR UPDATE` locking and `RateLimiterRedis` Lua scripts end-to-end.
- Optional Jest `coverageThreshold` enforcement once agreed by owner.

---

## 4. Honest Remaining Testing Gaps

Earlier gaps (`@siklo/shared-schemas` unit tests, controller unit specs, `collectCoverageFrom` boilerplate exclusions, CI `test:e2e`, and CI Postgres migration checks) are now resolved. Remaining Post-MVP gaps:

| Gap Area | Verified Repo Evidence | Risk / Impact |
| --- | --- | --- |
| **Zero frontend automated tests** | `apps/web/package.json` defines only `dev`, `build`, `start`, `lint`; zero `*.test.*` or `*.spec.*` files exist under `apps/web/` | UI regressions rely on manual smoke testing |
| **No real PostgreSQL or Redis integration tests** | `app.e2e-spec.ts` mocks `PrismaService` & `RedisService`; unit tests mock `$transaction` and `FOR UPDATE` locks | Real SQL `CHECK` violations, `FOR UPDATE` contention, and Redis Lua behavior are covered only by migrations CI + manual smoke testing |
| **Coverage threshold unset** | `apps/api/package.json` excludes `main.ts`, `generated/**`, `*.module.ts`, `*.spec.ts`, `*.types.ts`, `*.constants.ts`, with no `coverageThreshold` | `[TBD — Owner Decision Required]` |
| **Multi-service payment specs remain bundled** | `payments.service.spec.ts` covers `PaymentsSubmissionService`, `PaymentsScheduleService`, and `PaymentsPayoutService` in one file | Optional readability split later |

---

## 5. Phased Stabilization Test Plan

Execute in priority order to protect financial/ledger invariants and security controls without blocking stabilization:

### Phase 1: Financial & Shared Contract Hardening (Immediate Priority)

1. **Direct `@siklo/shared-schemas` unit tests:** Add tests covering `createGroupSchema` (`validateOrganizerFee` participating vs non-participating rules, `["CASH"]` default), `submitPaymentSchema` & `disbursePayoutSchema` (`validateDigitalTransferProof`), `paymentAccountDetailsSchema`, `optionalProofSchema` (`7_000_000` char cap) / `safeAvatarUrlSchema` (`2_000_000` char cap), `penalty-calculator.ts`, and `has-usable-payment-account.ts`.
2. **Pure domain & payment edge cases:** Add dedicated `computeGroupCompletion.spec.ts` (zero members, non-participating organizer fee completeness, legacy vs `RECEIVED` rounds) and expand payment service specs (splitting `payments.service.spec.ts` per service file) to cover `PENDING -> REJECTED -> PENDING -> VERIFIED` resubmission resets and combined `baseAmount + penaltyAmount + organizerFeeAmount` computations.
3. **Clean Jest coverage configuration:** Update `apps/api/package.json` `collectCoverageFrom` to exclude `src/generated/**`, `**/*.spec.ts`, `**/*.module.ts`, and `src/main.ts` before enforcing thresholds.

### Phase 2: Auth/Security Controller Tests & CI Integration Gates

1. **Controller & config specs:** Add behavioral unit tests for `auth.controller.ts` (IP + email rate limits, failure counter increment only on `UnauthorizedException`, cookie attributes), `users.controller.ts` (signup rate limit, password change cookie clearing), `groups.controller.ts`, `payments.controller.ts`, `invites.controller.ts`, `activity.controller.ts`, `notifications.controller.ts`, and `env.schema.ts`.
2. **Enable existing `test:e2e` in CI:** Add `pnpm --filter api test:e2e` to `.github/workflows/ci.yml` immediately (runs without external containers).
3. **Real PostgreSQL & Redis integration suite:** Add an integration job in CI with `postgres:16-alpine` and `redis` service containers running Prisma migrations and testing concurrent `FOR UPDATE` slot/capacity claims, `CHECK` constraints, `P2002` conflicts, `sessionVersion` revocation across REST + Socket.IO, and `RateLimiterRedis`.

### Phase 3: Frontend Component & Browser Smoke E2E

1. **Frontend unit/component runner:** Adopt `[TBD — Owner Decision Required]` (recommended: `Vitest` + React Testing Library) to test `useAuthGuard`, `axios.ts` 401 redirect exclusions, `GroupPaymentMethodSelector` cash-first/digital gating, `PaymentSubmissionModal`, and `useReceiptImageUpload`.
2. **Browser smoke E2E suite:** Adopt `[TBD — Owner Decision Required]` (recommended: `Playwright`) covering five core end-to-end flows against a running web + api + db + redis stack:
   - Auth lifecycle: signup -> protected dashboard -> signout -> signin.
   - Cash-first group creation -> invite accept / invite code join -> cycle start.
   - 4-stage financial lifecycle: member submit -> organizer reject -> member resubmit -> organizer verify -> payout disburse -> beneficiary confirm -> cycle completion.
   - Organizer digital payment account setup (`/settings?tab=payments`) unlocking `E_WALLET` / `BANK_TRANSFER`.
   - `FREE` plan `1` active group / `10` member limit enforcement.

### Owner Governance Decisions Required

- **Minimum Jest coverage threshold % (`apps/api` and `packages/shared-schemas`):** `[TBD — Owner Decision Required]`
- **Minimum frontend test coverage target & tooling (`Vitest` / `Playwright`):** `[TBD — Owner Decision Required]`
- **Staging / pre-release E2E execution cadence:** `[TBD — Owner Decision Required]`
- **Required CI status checks for `master` branch protection:** `[TBD — Owner Decision Required]`
