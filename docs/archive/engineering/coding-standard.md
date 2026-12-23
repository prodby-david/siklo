# Engineering Coding Standards

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `AGENTS.md`, `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `apps/api/eslint.config.mjs`, `apps/api/tsconfig.json`, `apps/api/.prettierrc`, `apps/api/package.json`, `apps/web/eslint.config.mjs`, `apps/web/tsconfig.json`, `apps/web/components.json`, `apps/web/next.config.ts`, `apps/web/package.json`, `packages/shared-schemas/tsconfig.json`, `packages/shared-schemas/package.json`, `packages/shared-schemas/src/index.ts`, `.github/workflows/ci.yml` |
| **Related Docs** | [Docs Index](../README.md), [Testing Strategy](./testing-strategy.md), [Architecture Decision Records](./decisions.md), [Architecture Overview](../architecture/architecture.md), [API Design](../architecture/api-design.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Workspace Overview & Governing Rules

Siklo is a `pnpm` monorepo (`packageManager: pnpm@12.4.2` in `package.json`, Node `24` in `.github/workflows/ci.yml` and Dockerfiles) organized into three workspaces under `pnpm-workspace.yaml`:

| Workspace | Package Name | Primary Stack | Path Alias |
| --- | --- | --- | --- |
| `apps/web` | `web` | Next.js `16.4.5` (App Router), React `19.3.1`, Tailwind CSS `^4`, React Hook Form `^7.79.0`, TanStack Query `^5.101.0`, Axios `^1.18.0` | `@/*` -> `./src/*` |
| `apps/api` | `api` | NestJS `^11.0.1`, Prisma `^7.8.0` (`@prisma/adapter-pg`), PostgreSQL, `ioredis` `^6.0.0`, Socket.IO `^4.8.3`, Zod `^4.4.3` | `@/*` -> `src/*` |
| `packages/shared-schemas` | `@siklo/shared-schemas` | TypeScript `^5.7.3`, Zod `^4.0.0` (peer), ESM (`"type": "module"`) | None (relative `.js` imports) |

Core engineering rules from `AGENTS.md`:

- **Inspect before editing:** Read existing implementations and follow established module patterns instead of inventing parallel abstractions.
- **Minimal focused diffs:** Keep changes scoped to the requested task; avoid unrelated refactoring or rewriting working code without cause.
- **Zero new dependencies by default:** Reuse existing workspace dependencies (`@siklo/shared-schemas`, `zod`, `lucide-react`, `sonner`, `@tanstack/react-query`, `rate-limiter-flexible`) unless approved.
- **Strict workspace hygiene:** Never commit secrets or `.env*` files, and never modify `node_modules/` or `apps/api/src/generated/`.

---

## 2. Naming Conventions

### 2.1 Symbols & Identifiers (`AGENTS.md`)

| Construct | Convention | Verified Repo Examples |
| --- | --- | --- |
| Functions & React Hooks | `camelCase` | `computeGroupCompletion`, `calculatePenaltyAmount`, `useAuthGuard`, `useCreateGroupController` |
| Classes & React Components | `PascalCase` | `GroupsCoreService`, `PaymentsController`, `HttpExceptionFilter`, `FormFieldShell`, `AvatarUploader` |
| Module Constants & Config Maps | `UPPER_SNAKE_CASE` | `SUBSCRIPTION_PLAN_LIMITS`, `GROUP_RULE_LIMITS`, `FINANCIAL_LIFECYCLE_STAGES`, `LARGE_BODY_ROUTES`, `ACCESS_TOKEN_MAX_AGE_MS` |
| Prisma Models & Enums | `PascalCase` models, `UPPER_SNAKE_CASE` enum values | `User`, `Group`, `Membership`, `Round`, `Payment`, `Invite`, `Activity`, `Notification`, `PaymentStatus.VERIFIED`, `RoundStatus.DISBURSED` |

### 2.2 File Naming Standards & Verified Codebase Variations

New files MUST follow `AGENTS.md` conventions. Where legacy files in the working tree diverge, follow the standard rule for new code and avoid introducing new inconsistencies:

| Layer / Artifact | Standard (`AGENTS.md`) | Verified Live Examples & Notes |
| --- | --- | --- |
| React feature components | `PascalCase.tsx` | `apps/web/src/features/settings/components/AvatarUploader.tsx`, `apps/web/src/shared/components/inputs/FormFieldShell.tsx` |
| `shadcn/ui` primitives | `lowercase.tsx` (`components.json`) | `apps/web/src/shared/components/ui/button.tsx`, `apps/web/src/shared/components/ui/dialog.tsx` |
| React hooks | `camelCase.ts` (`use*.ts`) | `apps/web/src/features/auth/shared/hooks/useAuthGuard.ts`, `apps/web/src/features/groups/hooks/useGroupSocket.ts` |
| Frontend API & utilities | `camelCase.ts` (or `<domain>.helper.ts` / `<domain>.utils.ts` in existing modules) | `apps/web/src/features/groups/api/createGroup.ts`, `apps/web/src/shared/utils/formatDate.ts`, `apps/web/src/shared/utils/error.helper.ts`, `apps/web/src/shared/utils/subscriptionPlan.utils.ts` |
| Frontend types & constants | Dot-separated lowercase (`*.types.ts`, `*.constants.ts`) | `apps/web/src/features/groups/types/group.types.ts`, `apps/web/src/features/payments/constants/payment.constants.ts`. Existing multi-word kebab-case files (e.g., `financial-workflow.constants.ts`, `create-group-field.types.ts`) are retained without renaming unless refactored. |
| NestJS modules, controllers, repositories | Dot-separated lowercase (`<domain>.module.ts`, `<domain>.controller.ts`, `<domain>.repository.ts`) | `apps/api/src/modules/groups/groups.controller.ts`, `apps/api/src/modules/payments/payments.repository.ts` |
| NestJS single & decomposed services | `<domain>.service.ts` or `services/<domain>-<slice>.service.ts` | `apps/api/src/modules/invites/invites.service.ts`, `apps/api/src/modules/groups/services/groups-core.service.ts`, `apps/api/src/modules/payments/services/payments-submission.service.ts` |
| Guards, pipes, filters, decorators, schemas | Dot-separated lowercase (`*.guard.ts`, `*.pipe.ts`, `*.filter.ts`, `*.decorator.ts`, `*.schema.ts`) | `jwt-auth.guard.ts`, `rate-limit.guard.ts`, `zod-validation.pipe.ts`, `http-exception.filter.ts`, `current-user.decorator.ts`, `packages/shared-schemas/src/groups/create-group.schema.ts`. Exception: `apps/api/src/commons/exceptions/too-many-request-exception.ts` omits `.exception.`; use `<name>.exception.ts` for new exceptions. |
| Backend utility helpers | `camelCase.ts` | `computeNextPayoutee.ts`, `generateInviteCode.ts`, `hasUsablePaymentAccount.ts`, `paymentCalculator.ts`, `selectCurrentCollectionRound.ts`, `shuffleMembers.ts` (`computeGroupCompletion` lives in `packages/shared-schemas/src/common/group-completion.ts`) |
| Unit & E2E specs | `<target>.spec.ts` (API unit), `*.e2e-spec.ts` (API E2E) | `apps/api/src/modules/groups/services/groups-core.service.spec.ts`, `apps/api/test/app.e2e-spec.ts` |
| Shared schemas (`@siklo/shared-schemas`) | Kebab-case + category suffix (`*.schema.ts`, `*.constants.ts`, `enums/*.ts`) | `packages/shared-schemas/src/groups/create-group.schema.ts`, `packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `packages/shared-schemas/src/common/has-usable-payment-account.ts` |

---

## 3. Monorepo Separation of Concerns (SoC)

### 3.1 Single Source of Truth (`packages/shared-schemas`)

All validation contracts, enums, and domain constants shared across `apps/api` and `apps/web` MUST live in `packages/shared-schemas/src/` and be exported via `packages/shared-schemas/src/index.ts`:

- **Schemas & DTO types:** Auth (`signin.schema.ts`, `signup.schema.ts`, `password.schema.ts`), User (`payment-accounts.schema.ts`, `invite-user.schema.ts`), Groups (`create-group.schema.ts`, `join-group.schema.ts`, `update-group.schema.ts`), Payments & Payouts (`payment.schema.ts`, `payout.schema.ts`), AI (`chat-message.schema.ts`), and Common (`identifier.schema.ts`, `payment-proof.validation.ts`).
- **Domain constants & pure calculators:** `SUBSCRIPTION_PLAN_LIMITS`, `SUBSCRIPTION_PLAN_LABELS`, `GROUP_RULE_LIMITS` (`subscription-plan.constants.ts`), `calculateEffectiveDeadline`, `calculateDaysOverdue`, `calculateRoundedLatePenalty`, `calculateRoundTargetDate` (`penalty-calculator.ts`), `computeGroupCompletion` (`group-completion.ts`), and `hasPaymentAccountForMethod` / `getMissingPaymentMethods` / `getDefaultAllowedPaymentMethods` (`has-usable-payment-account.ts`).
- **ESM import rule:** Because `packages/shared-schemas/package.json` declares `"type": "module"` and `tsconfig.json` uses `"module": "nodenext"`, relative imports inside `packages/shared-schemas/src/` MUST include explicit `.js` extensions (e.g., `import { PAYMENT_METHODS } from "../enums/payment-method.js"`).
- **Build-before-consume rule:** Run `pnpm shared:build` after editing `packages/shared-schemas/src/` so `./dist/index.js` and `./dist/index.d.ts` are updated for downstream TypeScript checks and builds. (`chatRequestSchema` is centralized here; `create-group.validator.ts` and `UploadsModule` were removed.)

### 3.2 Backend Layering (`apps/api/src/`)

NestJS modules under `apps/api/src/modules/` follow a strict **Controller -> Service -> Repository** separation:

1. **Controller (`*.controller.ts`):**
   - Owns route mapping, `@UseGuards(JwtAuthGuard)`, `@RateLimitPolicy(...)`, `@CurrentUser('sub')` extraction, UUID path/query validation via `ParseUUIDPipe`, payload validation via `new ZodValidationPipe(schema)`, manual `RateLimitService` calls in `auth.controller.ts` and `users.controller.ts` (note: `AiService.handleMessage` calls `RateLimitService` after checking `SubscriptionPlan.PREMIUM`), and HttpOnly cookie set/clear (`auth.controller.ts`, `users.controller.ts`).
   - Controllers MUST NOT query `PrismaService` directly or embed multi-step business logic.
2. **Service (`*.service.ts` or `services/*-*.service.ts`):**
   - Owns authorization/membership verification, domain invariants, Prisma `$transaction` boundaries, post-commit broadcasts (`ActivityService.broadcastActivity`, `NotificationsService`, `WebsocketService`), and semantic NestJS exceptions (`NotFoundException`, `ForbiddenException`, `ConflictException`, `BadRequestException`).
   - Large modules (`groups`, `payments`) are split into single-responsibility services (`groups-core`, `groups-cycle`, `groups-members`, `groups-turns`; `payments-submission`, `payments-schedule`, `payments-payout`).
3. **Repository (`*.repository.ts`):**
   - Encapsulates most Prisma queries (`this.prisma` or optional `tx?: Prisma.TransactionClient`), row locks (`SELECT id FROM "..." WHERE id = ${id} FOR UPDATE`), minimal field `select` clauses (omitting sensitive fields like `password` and peer `paymentAccounts`), and atomic `updateMany` conditional state transitions. (Exceptions querying Prisma directly: `ActivityService.getGroupActivities`, `AiService.handleMessage`, `WebsocketGateway`, `JwtAuthGuard`, `HealthController`, and `tx` calls inside `Groups*Service`.)
4. **Shared Infrastructure (`src/database/`, `src/infrastructure/`, `src/commons/`, `src/configs/`):**
   - Global `PrismaModule` (`PrismaService` with `@prisma/adapter-pg`), `RedisModule` (`RedisService`), `RateLimitModule` (`RateLimitService`), `S3Module` (`S3Service`), `envSchema` (`configs/env.schema.ts`), and `commons/` guards, pipes, filters, decorators, exceptions, and utils.

### 3.3 Frontend Layering (`apps/web/src/`)

Next.js App Router code follows a **Route -> Feature Module -> Shared Primitives** architecture:

- **`src/app/`:** Route definitions (`page.tsx`, `layout.tsx`), `globals.css`, and route-group protection (`src/app/(protected)/layout.tsx` running `useAuthGuard` and rendering `DashboardClientLayout`). Keep `page.tsx` files lightweight and delegate state/rendering to `src/features/`.
- **`src/features/<feature>/`:** Self-contained vertical slices structured by layer:
  - `api/` — Typed Axios requests using `@/shared/lib/axios` (`withCredentials: true`).
  - `hooks/` — TanStack Query `useQuery`/`useMutation` hooks, socket listeners (`useNotificationSocket`, `useGroupSocket`), and form/page controllers (`useCreateGroupController`, `useChatUI`).
  - `ui/` & `components/` — Feature-level views (`ChatUI.tsx`, `GroupDetailsUI.tsx`, `SettingsUI.tsx`) and decomposed presentational components. Components MUST avoid embedding raw Axios calls directly; delegate API work to `api/` + `hooks/`.
  - `constants/`, `types/`, `utils/`, `validator/` — Feature-local constants, TypeScript interfaces, pure helpers, and Zod form bindings.
- **`src/shared/`:** Reusable cross-feature modules (`components/ui/`, `components/inputs/FormFieldShell.tsx`, `components/overdrive/`, `components/delight/`, `components/workflow/`, `motion/`, `providers/`, `hooks/`, `lib/axios.ts`, `utils/error.helper.ts`, `config/url.ts`).
- **React Compiler compatibility:** `apps/web/next.config.ts` sets `reactCompiler: true` (backed by `babel-plugin-react-compiler`). Follow strict Rules of React: no mutating props/state during render, no conditional hook calls, and keep effects pure with complete dependency arrays.

---

## 4. TypeScript, Linting & Formatting Configuration

### 4.1 TypeScript Compiler Profiles

| Workspace | `strict` | `target` | `module` / `moduleResolution` | Key Flags & Notes |
| --- | --- | --- | --- | --- |
| Root `tsconfig.json` | N/A | N/A | N/A | Solution-style `"files": []` referencing `apps/api`, `apps/web`, `packages/shared-schemas` |
| `packages/shared-schemas/tsconfig.json` | `true` | `ES2023` | `nodenext` / `nodenext` | `composite: true`, `declaration: true`, `declarationMap: true`, `isolatedModules: true` |
| `apps/web/tsconfig.json` | `true` | `ES2017` | `esnext` / `bundler` | `jsx: react-jsx`, `noEmit: true`, `allowJs: true`, `paths: { "@/*": ["./src/*"] }` |
| `apps/api/tsconfig.json` | `strictNullChecks: true`, `noImplicitAny: true`, `strictBindCallApply: true`, `noFallthroughCasesInSwitch: true` | `ES2023` | `nodenext` / `nodenext` | `composite: true`, `resolvePackageJsonExports: true`, `emitDecoratorMetadata: true`, `experimentalDecorators: true`, `removeComments: true`, `paths: { "@/*": ["src/*"] }` |

**API TypeScript standard:** New backend modules MUST declare explicit parameter and return/DTO types (inferred from `@siklo/shared-schemas` or `Prisma` types) and avoid introducing `any`.

**Jest `ts-jest` resolution note:** Both `apps/api/package.json` (`jest.transform`) and `apps/api/test/jest-e2e.json` override `tsconfig` to `"module": "commonjs"`, `"moduleResolution": "node"`, and `"resolvePackageJsonExports": false`, mapping `@siklo/shared-schemas` directly to `packages/shared-schemas/src/index.ts`. Avoid patterns in `packages/shared-schemas` that fail under either `nodenext` builds or CommonJS Jest execution.

### 4.2 ESLint & Prettier Rules

- **Backend (`apps/api/eslint.config.mjs` + `apps/api/.prettierrc`):**
  - Extends `@eslint/js` recommended, `typescript-eslint` recommended, and `eslint-plugin-prettier/recommended`.
  - Globals: Node + Jest. Ignores `eslint.config.mjs`, `dist/**`, `src/generated/**`.
  - Rules: `@typescript-eslint/no-unused-vars: ['error', { argsIgnorePattern: '^_' }]`, `'prettier/prettier': ['error', { endOfLine: 'auto' }]`, `@typescript-eslint/no-explicit-any: 'warn'`.
  - Prettier (`apps/api/.prettierrc`): `singleQuote: true`, `trailingComma: 'all'`.
  - Note: `apps/api/package.json` defines `"lint": "eslint \"src/**/*.ts\" \"test/**/*.ts\""` (check-only; use `lint:fix` to auto-fix), matching `.github/workflows/ci.yml`.
- **Frontend (`apps/web/eslint.config.mjs`):**
  - Uses ESLint flat config (`defineConfig`) with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, `next-env.d.ts`.
- **Shared Schemas (`packages/shared-schemas/package.json`):**
  - Verified via `pnpm shared:build` (`tsc`) and `pnpm --filter shared-schemas test` (`node --test test/*.test.mjs`).
- **Comments rule (`AGENTS.md`):** Avoid including comments in source code — prefer clear names and small cohesive functions.

---

## 5. Error Handling, Concurrency & Security Patterns

### 5.1 Backend Error & Validation Flow

- **Input validation:** Validate all request bodies and query parameters with `ZodValidationPipe` (`apps/api/src/commons/pipes/zod-validation.pipe.ts`), which converts `ZodError` into `BadRequestException` formatted as `<field.path>: <message>` (or `<message>` for root errors). Validate route UUIDs and optional UUID query parameters with `ParseUUIDPipe`.
- **Global exception envelope:** `HttpExceptionFilter` (`apps/api/src/commons/filters/http-exception.filter.ts`) catches all exceptions and returns:
  ```json
  {
    "statusCode": 400,
    "code": "REQUEST_ERROR",
    "message": "...",
    "path": "/auth/signin",
    "timestamp": "2026-12-14T...",
    "requestId": "<sanitized-or-generated-uuid>"
  }
  ```
  - Maps Prisma `P2002` to `409 Conflict` (`email` -> `"Email is already used."`, `contactNumber` -> `"Contact number is already in use."`) and `P2025` to `404 Not Found` (`"Requested record was not found"`).
  - Emits `Retry-After` HTTP header and `retryAfterSeconds` JSON field on `429` (`TooManyRequestsException`).
  - Validates `x-request-id` against `/^[A-Za-z0-9_-]{1,64}$/` and strips query strings by logging `request.path`.
  - Preserves exposed 4xx Express body-parser errors (e.g., `413 PayloadTooLargeError`).
- **Transaction & broadcast ordering:** Never call `activityService.broadcastActivity`, `notificationsService`, or `websocketService` before `prisma.$transaction(...)` commits. Pass `tx` into repository/activity methods inside the transaction, return the persisted entity, and broadcast/notify after the transaction resolves.
- **Row locking & atomic updates:** Lock parent `Group` or `User` rows (`FOR UPDATE`) for multi-step capacity, cycle start, slot selection, or invite acceptance mutations, and use atomic `updateMany` filters (`status: PENDING` / `DISBURSED`) to reject concurrent state races with `ConflictException`.

### 5.2 Frontend Error & Auth Handling

- **Error normalization:** Always extract API errors via `getApiErrorMessage(error, fallback)` (`apps/web/src/shared/utils/error.helper.ts`) before passing messages to `toast.error(...)` or UI alert banners.
- **Auth session handling:** All protected API calls share `api` (`apps/web/src/shared/lib/axios.ts`, `withCredentials: true`, `timeout: 30000`). On `401` inside a protected route (`isProtectedRoutePath`), the Axios response interceptor redirects to `/signin`, except on `/users/me/password` (where a `401` represents wrong current password inline feedback).
- **Body & upload constraints:** Align client uploaders with backend `LARGE_BODY_ROUTES` (`8mb` limit in `apps/api/src/main.ts`) and shared Zod limits (`optionalProofSchema` max `7_000_000` chars, `safeAvatarUrlSchema` max `2_000_000` chars in `packages/shared-schemas/src/common/identifier.schema.ts`; 5 MB raw file guard in `useReceiptImageUpload.ts` and `AvatarUploader.tsx`).

---

## 6. Git Workflow, Conventional Commits & Pre-Merge Checklist

### 6.1 Branching & CI Triggers

Per `.github/workflows/ci.yml`:

- Primary integration branch: `master` (CI runs on `push` to `master` and `features/*`, and on `pull_request` targeting `master`).
- Feature and fix work should branch from `master` using `features/<short-topic>` so push CI runs prior to opening a PR into `master`.

### 6.2 Conventional Commits (`git log`)

Commit subjects follow Conventional Commits (`<type>(<scope>): <concise imperative summary>`), matching `AGENTS.md`'s standard prefix requirement and the actual files changed:

- **Observed repo types:** `feat`, `fix`, `refactor`, `style`, `docs`, `chore` (plus `test`, `ci`, `perf`, `build` when applicable).
- **Standard scopes:** `api`, `web`, `shared-schemas`, `auth`, `groups`, `payments`, `invites`, `chat`, `dashboard`, `settings`, `prisma`, `infra`, `marketing`, `branding`.
- **Examples from repo history:**
  - `feat(shared-schemas): enforce cash-first defaults and digital proof rules`
  - `feat(api): enforce cash-first onboarding, advance turns, and payout guards`
  - `feat(web): refine UI polish, cash-first flows, turn queue, and motion`
  - `fix(api): remove invalid client access before initialization in redis service`

### 6.3 Pre-Merge Verification Checklist

Every PR targeting `master` MUST pass all automated CI checks (`.github/workflows/ci.yml`) and local verification gates:

- [ ] `pnpm shared:build` — compiles `@siklo/shared-schemas` without type errors.
- [ ] `pnpm --filter shared-schemas test` — passes shared contract unit tests (see [Testing Strategy](./testing-strategy.md)).
- [ ] `pnpm --filter api exec prisma generate` — regenerates Prisma 7 client when `schema.prisma` changes.
- [ ] `pnpm web:lint` — passes Next.js ESLint (`core-web-vitals` + `typescript`).
- [ ] `pnpm web:build` — succeeds with `next build` (including React Compiler & TypeScript checks).
- [ ] `pnpm --filter api exec eslint "src/**/*.ts" "test/**/*.ts"` — passes API ESLint & Prettier checks with zero errors.
- [ ] `pnpm --filter api test` — passes all API Jest unit suites (exact counts in [Testing Strategy](./testing-strategy.md)).
- [ ] `pnpm --filter api test:e2e` — passes API Supertest integration suite (`apps/api/test/app.e2e-spec.ts`, executed in CI).
- [ ] `pnpm api:build` — passes NestJS production build.
- [ ] **Manual checks:** No `.env` or secret values added; any new environment variables documented in `apps/api/src/configs/env.schema.ts` and deployment manifests; PR description clearly explains scope, testing performed, and any schema migrations.
- [ ] **Required PR approvals & branch protection rules:** `[TBD — Owner Decision Required]`

---

## 7. Documentation Maintenance Rules

- **Keep docs synchronized with code:** Any change to Prisma schema, routes, shared Zod schemas, env vars, CI workflows, or architecture decisions MUST update the corresponding doc(s) under `docs/`.
- **Zero-fabrication & canonical terms:** Use exact Prisma model/enum names (`User`, `Group`, `Membership`, `Round`, `Payment`, `Invite`, `Activity`, `Notification`, `SubscriptionPlan`, etc.), repo-relative paths (never machine-local paths), relative markdown links between docs, and `[TBD — Owner Decision Required]` for unconfirmed governance targets.
- **Metadata header:** Every file under `docs/` MUST preserve the standard 5-field metadata table (`Status`, `Last Verified`, `Baseline`, `Source of Truth`, `Related Docs`) at the top.
