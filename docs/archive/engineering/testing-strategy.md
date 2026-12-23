# Testing Strategy & Automated Test Inventory

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-22 |
| **Source of Truth** | `.github/workflows/ci.yml`, `package.json`, `apps/api/package.json`, `apps/api/test/jest-e2e.json`, `apps/api/test/app.e2e-spec.ts`, `apps/web/package.json`, `packages/shared-schemas/package.json`, `packages/shared-schemas/test/schemas.test.mjs`, and all `37` `apps/api/src/**/*.spec.ts` files |
| **Related Docs** | [Docs Index](../README.md), [Coding Standard](./coding-standard.md), [ADRs](./decisions.md), [Known Issues](../project-management/known-issues.md), [Backlog](../project-management/backlog.md) |

---

## 1. Current Verification Baseline

| Check | Command | Last Run Status (`2026-12-22`) | Notes |
| --- | --- | --- | --- |
| Shared Schemas Tests | `pnpm --filter shared-schemas test` | **Passed (`8` `describe` suites, `23/23` tests)** | Runs `node --test test/*.test.mjs` against compiled `dist/` (`1` file: `schemas.test.mjs`) |
| API Unit Tests (Jest) | `pnpm --filter api test` | **Passed (`37/37` suites, `190/190` tests)** | Prisma/Redis/external SDKs mocked; boilerplate excluded from `collectCoverageFrom` |
| API HTTP E2E (Supertest) | `pnpm --filter api test:e2e` | **Passed (`1/1` suite, `10/10` tests)** | `1` file (`app.e2e-spec.ts`); mocks `PrismaService` & `RedisService` |
| CI Postgres Migrations | `pnpm --filter api exec prisma migrate deploy` | **Configured in CI (`migration-check` job)** | Runs against `postgres:16-alpine` service container (`36` migrations) |
| API & Web Lint / Builds | `pnpm api:lint`, `pnpm web:lint`, `pnpm api:build`, `pnpm web:build` | **Passed (`2026-12-22`)** | Local `pnpm api:lint` and CI both run `eslint "src/**/*.ts" "test/**/*.ts"` |
| Frontend Automated Tests | N/A | **Not Configured** | `apps/web/package.json` has no test runner or `*.spec.*`/`*.test.*` files |

---

## 2. Automated Test Inventory

### 2.1 API Jest Unit Specs (`37` Files, `190` Tests)

All `37` unit spec files live under `apps/api/src/` (`testRegex: ".*\\.spec\\.ts$"` in `apps/api/package.json`).

#### Commons & Cross-Cutting (`6` suites, `22` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/commons/filters/http-exception.filter.spec.ts` | 6 | `headersSent` guard, `429` `retryAfterSeconds` + `Retry-After`, `x-request-id` UUID sanitization, Prisma `P2002`/`P2025`, Express `413` |
| `apps/api/src/commons/guards/jwt-auth.guard.spec.ts` | 6 | Valid/stale `sessionVersion`, missing user, invalid JWT, DB failure propagation, missing `access_token` cookie |
| `apps/api/src/commons/guards/rate-limit.guard.spec.ts` | 3 | `@RateLimitPolicy` metadata handling, IP vs `user.sub` keying, limiter delegation |
| `apps/api/src/commons/pipes/zod-validation.pipe.spec.ts` | 2 | Root and nested field-path first-issue formatting |
| `apps/api/src/commons/utils/computeNextPayoutee.spec.ts` | 3 | First unpaid round recipient, multi-cycle advancement, `null` when completed |
| `apps/api/src/commons/utils/generateInviteCode.spec.ts` | 2 | 12-char uppercase hex format and randomness |

#### Infrastructure (`3` suites, `12` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/infrastructure/rate-limit/rate-limit.service.spec.ts` | 4 | In-memory fallback on Redis outage, skipped Redis delete while reconnecting, monotonic IP cap, policy limiters |
| `apps/api/src/infrastructure/redis/redis.service.spec.ts` | 3 | Startup outage warning, disconnect, disconnect error handling |
| `apps/api/src/infrastructure/s3/s3.service.spec.ts` | 5 | Unconfigured `503`, `WHEN_REQUIRED` checksums + `ContentLength`, range header byte reads, `signOptionalKey`, `deleteObjectSafely` |

#### Auth, Token & Users (`5` suites, `38` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/auth/auth.controller.spec.ts` | 3 | Sign-in/sign-out cookie attributes, rate-limit handling, delegation |
| `apps/api/src/modules/auth/auth.service.spec.ts` | 13 | `signIn` timing dummy-hash, invalid password, token issuance, `signOut` `sessionVersion` CAS + WS disconnect, password helpers |
| `apps/api/src/modules/token/token.service.spec.ts` | 3 | `generateAccessToken` (`sessionVersion` payload), `verifyAccessToken` |
| `apps/api/src/modules/users/users.controller.spec.ts` | 4 | Signup rate limit, profile/password delegation, cookie handling |
| `apps/api/src/modules/users/users.service.spec.ts` | 15 | `createUser`, `getCurrentUserName` (signed avatar), `updateUserProfile` (email re-auth, S3 validation + old-avatar delete), `updatePaymentAccounts`, `changeUserPassword`, `getUserByEmail` |

#### Groups & AI Tool (`7` suites, `31` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/groups/ai/create-group.tool.spec.ts` | 1 | `prepareGroupCreationTool` validates with `createGroupSchema` without DB writes |
| `apps/api/src/modules/groups/groups.controller.spec.ts` | 2 | Routing & delegation across all `4` `Groups*Service` providers |
| `apps/api/src/modules/groups/groups.repository.spec.ts` | 3 | `getGroupById`, `getUserGroup` field stripping, membership limit queries |
| `apps/api/src/modules/groups/services/groups-core.service.spec.ts` | 11 | `createGroup` (plan limits + participating `3`-group cap + manager-only fee rules), `getGroupById` redaction, `updateGroup`, `deleteGroup`, `getUsersGroup` |
| `apps/api/src/modules/groups/services/groups-cycle.service.spec.ts` | 3 | `startGroupCycle`, round generation, `PENDING` invite cancellation, `RANDOM` repositioning |
| `apps/api/src/modules/groups/services/groups-members.service.spec.ts` | 5 | `joinGroup` / `addMemberToGroupInTx` (`3`-group cap, exemptions, guards), `removeMember` (invite cancel, WS eviction) |
| `apps/api/src/modules/groups/services/groups-turns.service.spec.ts` | 6 | `selectSlot` (non-participating block, idempotency, `P2002`), `sendAnnouncement` |

#### Invites (`2` suites, `13` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/invites/invites.controller.spec.ts` | 2 | Delegation, guards, `@RateLimitPolicy` |
| `apps/api/src/modules/invites/invites.service.spec.ts` | 11 | `createInvite`, `acceptInvite` (tx + CAS + broadcast + error propagation), `declineInvite` |

#### Payments & Payouts (`5` suites, `36` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/payments/payments.controller.spec.ts` | 2 | Routing & delegation across all `3` `Payments*Service` providers |
| `apps/api/src/modules/payments/payments.repository.spec.ts` | 5 | Pending queue selection (`take: 100`), atomic `updateMany` CAS, active-group query |
| `apps/api/src/modules/payments/payments.service.spec.ts` | 19 | `submitPayment` (S3 validation + post-commit cleanup), `verifyPayment`, `rejectPayment`, `disbursePayout`, `confirmPayoutReceipt`, `getPendingPayments` (S3 signing), `getNearestUnpaidContribution` |
| `apps/api/src/modules/payments/utils/paymentCalculator.spec.ts` | 7 | Grace boundaries, rounding, multi-day overdue, contribution due math |
| `apps/api/src/modules/payments/utils/selectCurrentCollectionRound.spec.ts` | 3 | Active collection round selection |

#### Uploads (`1` suite, `8` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/uploads/uploads.service.spec.ts` | 8 | `{resources}/{userId}/{category}/{uuid}.{ext}` key minting, membership/organizer authorization, S3 `HeadObject` + 12-byte magic-byte validation, invalid-object auto-deletion |

#### Activity & Notifications (`4` suites, `11` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/activity/activity.controller.spec.ts` | 2 | Delegation & `JwtAuthGuard` |
| `apps/api/src/modules/activity/activity.service.spec.ts` | 3 | Non-tx broadcast, tx deferral, non-member `403` |
| `apps/api/src/modules/notifications/notifications.controller.spec.ts` | 2 | Delegation, guards, `@RateLimitPolicy` |
| `apps/api/src/modules/notifications/notifications.service.spec.ts` | 4 | `markNotificationRead`, `createNotificationsMany` WS emissions |

#### AI Assistant, WebSocket & Health (`4` suites, `19` tests)

| Spec File | Tests | Verified Scope |
| --- | --- | --- |
| `apps/api/src/modules/ai/ai.controller.spec.ts` | 3 | Instantiation, forwarding to `AiService`, empty-text fallback reply |
| `apps/api/src/modules/ai/ai.service.spec.ts` | 5 | `PREMIUM`-before-quota gate, lazy Ollama (`qwen3:4b`) vs Gemini (`gemini-2.0-flash`), `429`/`503` mapping |
| `apps/api/src/modules/websocket/websocket.gateway.spec.ts` | 6 | `allowRequest` Origin check (prod missing-Origin block), JWT `exp` timer & `sessionVersion`, `join-group`/`leave-group` |
| `apps/api/src/modules/health/health.controller.spec.ts` | 5 | `ok`, `3s` cache, `1s` Redis timeout `degraded`, `503` DB failure |

### 2.2 API HTTP Integration ("E2E") Suite (`1` File, `10` Tests)

- **Config:** `apps/api/test/jest-e2e.json` (maps `@siklo/shared-schemas` directly to `packages/shared-schemas/src/index.ts`).
- **Spec:** `apps/api/test/app.e2e-spec.ts` boots `AppModule` + `configureApp(app)` with Supertest (`PrismaService`, `RedisService`, `cookie`, and AI SDKs mocked):
  1. `GET /health` returns `200`, `status: 'ok'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, no `X-Powered-By`.
  2. `GET /health` returns `503` with `path: '/health'` on DB failure.
  3. Cross-origin `POST /auth/signin` returns `403`.
  4. Cookie-authenticated `POST /auth/signout` without matching `Origin` returns `403`.
  5. Same-origin `POST /auth/signout` increments `sessionVersion`.
  6. Invalid `x-request-id` replaced with UUID; query params stripped from `path` on `400`.
  7. `429` responses preserve `retryAfterSeconds` and emit `Retry-After`.
  8. Prisma `P2002` on `contactNumber` maps to `409` (`"Contact number is already in use."`).
  9. `POST /users` rejects missing or `false` `acceptedPolicies` with `400`.
  10. Uniform `100kb` JSON body limit rejects oversized (`150 * 1024`-byte) payloads with `413` across `/auth/signin`, `POST /users`, and `PATCH /users/me/profile`; invalid `avatarUrl` returns `400`; `POST /uploads/presign` enforces auth (`401`) and rejects invalid MIME types (`400`).

### 2.3 Shared Schemas Suite (`1` File, `8` `describe` Suites, `21` Tests)

- `packages/shared-schemas/test/schemas.test.mjs` covers `createGroupSchema`, `updateGroupSchema`, `sendAnnouncementSchema`, `createUserSchema` / `userProfileSettingSchema` (`/^09\d{9}$/`), raster magic-byte validation, shared payment/penalty helpers (UTC `23:59:59.999Z`), `chatRequestSchema`, `computeGroupCompletion`, and `paymentAccountDetailsSchema`.

---

## 3. CI Pipeline (`.github/workflows/ci.yml`)

Triggered on `push` (`master`, `features/*`) and `pull_request` (`master`) on `ubuntu-latest` with Node `24` and `pnpm install --frozen-lockfile`:
1. **`build`:** `pnpm shared:build`, `pnpm --filter shared-schemas test`, `prisma generate`, `pnpm web:lint`, `pnpm web:build`, API `eslint "src/**/*.ts" "test/**/*.ts"`, `pnpm --filter api test`, `pnpm --filter api test:e2e`, `pnpm api:build`.
2. **`migration-check`:** `postgres:16-alpine` service container running `prisma validate` and `prisma migrate deploy`.

---

## 4. Remaining Testing Gaps

- **No frontend test runner:** `apps/web/package.json` has zero automated component or browser E2E tests (deferred Post-MVP — Vitest / Playwright if adopted later).
- **No live Postgres + Redis integration suite:** `app.e2e-spec.ts` mocks both services, so `FOR UPDATE` locking, live `CHECK` constraints, and `RateLimiterRedis` scripts are not exercised together in CI.
- **Minor uncovered units:** `apps/api/src/configs/env.schema.ts` has no dedicated spec; `schemas.test.mjs` does not directly test `validateOrganizerFee`, `validateDigitalTransferProof`, or `optionalProofSchema`/`safeAvatarUrlSchema` max-length caps.
- **Optional coverage threshold:** `collectCoverageFrom` in `apps/api/package.json` excludes boilerplate (`main.ts`, `generated/**`, `*.module.ts`, `*.spec.ts`, `*.types.ts`, `*.constants.ts`), with no `coverageThreshold` set yet.
- **Optional readability split:** `payments.service.spec.ts` tests all `3` `Payments*Service` classes in one file.
