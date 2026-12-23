# System Architecture

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `.npmrc`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `.github/workflows/ci.yml`, `apps/api/package.json`, `apps/api/Dockerfile`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/database/**`, `apps/api/src/infrastructure/**`, `apps/api/src/modules/**`, `apps/web/package.json`, `apps/web/Dockerfile`, `apps/web/next.config.ts`, `apps/web/src/app/layout.tsx`, `apps/web/src/app/(protected)/layout.tsx`, `apps/web/src/shared/**`, `packages/shared-schemas/package.json`, `packages/shared-schemas/src/index.ts`, `README.md` |
| **Related Docs** | [Docs Index](../README.md), [System Design](./system-design.md), [Database Schema](./db-schema.md), [API Design](./api-design.md), [Security Architecture](./security.md), [Architecture Decisions](../engineering/decisions.md), [Coding Standards](../engineering/coding-standard.md), [PRD](../product/prd.md), [Known Issues](../project-management/known-issues.md) |

## 1. Architectural Overview & Core Boundary

Siklo is a full-stack TypeScript monorepo (`pnpm` workspaces) supporting Filipino **paluwagan** (rotating savings and credit association) groups through a **non-custodial shared ledger** with **0% platform cuts** (`apps/web/src/shared/constants/financial-workflow.constants.ts`).

- **In-Platform Responsibility:** User authentication, group rules and member rotation schedules, contribution proof recording (`PENDING` -> `VERIFIED` / `REJECTED`), payout round tracking (`PENDING` -> `DISBURSED` -> `RECEIVED`), real-time group activity feeds, user notifications, and Premium-gated AI group drafting.
- **Outside-Platform Boundary (Intentional Manual Process):** Actual Philippine Peso (`₱`) transfers between `Member`, `Organizer`, and `Beneficiary` occur externally via `E_WALLET` (GCash, Maya), `BANK_TRANSFER`, or `CASH` on hand. Siklo never holds, settles, or takes custody of funds.

## 2. Monorepo Structure & Workspace Topology

| Workspace | Package Name | Purpose | Maturity | Source Path |
| --- | --- | --- | --- | --- |
| Root Monorepo | `Siklo` (`pnpm@12.4.2`) | Workspace orchestration, root TypeScript project references, Docker & CI definitions | Implemented & Active | `package.json`, `pnpm-workspace.yaml`, `tsconfig.json` |
| Web Frontend | `web` (`v0.1.0`) | Next.js 16 App Router UI, TanStack Query client cache, Socket.IO real-time listeners, React Hook Form + Zod validation | Implemented & Active | `apps/web/` |
| Backend API | `api` (`v0.0.1`) | NestJS 11 REST & Socket.IO server, Prisma 7 PostgreSQL persistence, Redis rate limiting, AI assistant | Implemented & Active | `apps/api/` |
| Shared Contracts | `@siklo/shared-schemas` (`v0.0.1`) | Shared Zod v4 validation schemas, DTO types, domain enums, plan/group limits, and deterministic penalty/date calculators | Implemented & Active | `packages/shared-schemas/` |

### Root Configuration Details
- **Package Manager & Node Version:** Root `package.json` pins `"packageManager": "pnpm@12.4.2"` and `"type": "module"`; Dockerfiles (`apps/api/Dockerfile`, `apps/web/Dockerfile`) and CI (`.github/workflows/ci.yml`) standardize on **Node.js 24**.
- **Hoisting & Native Add-ons:** `.npmrc` sets `public-hoist-pattern[]=*`; `pnpm-workspace.yaml` explicitly allows build scripts for `@nestjs/core`, `@prisma/engines`, `bcrypt`, `msgpackr-extract`, `prisma`, `sharp`, and `unrs-resolver`.
- **TypeScript Project References:** Root `tsconfig.json` references `apps/api`, `apps/web`, and `packages/shared-schemas`.

## 3. System Context & Container Diagram

```mermaid
flowchart TB
  subgraph Clients["Browser Clients"]
    UserBrowser["User Browser (Organizer / Member / Beneficiary)"]
  end

  subgraph ExternalOffPlatform["Off-Platform Channels (Non-Custodial)"]
    ExternalPay["GCash / Maya / Bank Transfer / Cash on Hand"]
  end

  subgraph SikloPlatform["Siklo Application Runtime"]
    WebApp["apps/web (Next.js 16.4.5 App Router + React 19.3.1, Port 3000)"]
    ApiApp["apps/api (NestJS 11 + Express 5 + Socket.IO 4.8.3, Port 3001)"]
    SharedLib["packages/shared-schemas (@siklo/shared-schemas, Zod v4 dist/)"]
  end

  subgraph DataAndInfra["Backing Stores & External Services"]
    PostgresDB[("PostgreSQL 16 (Primary Relational Ledger via Prisma 7 + pg)")]
    RedisStore[("Redis (ioredis + rate-limiter-flexible)")]
    GeminiAPI["Google Gemini API (gemini-2.0-flash, NODE_ENV=production)"]
    OllamaLocal["Local Ollama Server (qwen3:4b at localhost:11434/api, non-prod)"]
    AwsS3[("AWS S3 Bucket (S3Service parked Post-MVP; UploadsModule removed)")]
  end

  UserBrowser -->|"HTTPS/HTTP Pages & Static Assets"| WebApp
  UserBrowser -->|"REST JSON + HttpOnly access_token Cookie (Axios)"| ApiApp
  UserBrowser -->|"WebSocket + Cookie Auth (socket.io-client)"| ApiApp
  UserBrowser -.->|"Direct P2P Transfers Outside Siklo (0% Platform Cut)"| ExternalPay

  WebApp -.->|"Workspace Import (dist/)"| SharedLib
  ApiApp -.->|"Workspace Import (dist/)"| SharedLib

  ApiApp -->|"SQL over pg Pool (@prisma/adapter-pg)"| PostgresDB
  ApiApp -->|"Rate Limits (Memory Fallback) & Health Ping"| RedisStore
  ApiApp -->|"AI Chat (Production + PREMIUM)"| GeminiAPI
  ApiApp -->|"AI Chat (Non-Production + PREMIUM)"| OllamaLocal
  ApiApp -.->|"Parked Post-MVP Scaffold (No Routes)"| AwsS3
```

## 4. Verified Technology Stack & Dependency Matrix

All versions below are verified directly against `package.json`, `apps/web/package.json`, `apps/api/package.json`, and `packages/shared-schemas/package.json`.

### 4.1 Frontend (`apps/web`)
| Layer | Package(s) | Verified Version(s) | Role & Notes |
| --- | --- | --- | --- |
| Framework & Compiler | `next`, `react`, `react-dom`, `babel-plugin-react-compiler` | `next@16.4.5`, `react@19.3.1`, `react-dom@19.3.1`, `1.0.0` | App Router; `next.config.ts` enables `reactCompiler: true`, `devIndicators: false`, and conditional `output: "standalone"` |
| Styling & UI Primitives | `tailwindcss` *(dev)*, `@tailwindcss/postcss` *(dev)*, `shadcn` *(dev)*, `@base-ui/react`, `tw-animate-css` *(dev)*, `class-variance-authority`, `clsx`, `tailwind-merge` | `^4`, `^4`, `^4.12.0`, `^1.6.0`, `^1.4.0`, `^0.7.1`, `^2.1.1`, `^3.6.0` | Tailwind CSS v4 CSS-first tokens in `apps/web/src/app/globals.css`; `shadcn` (`base-luma` style in `components.json`) + Base UI primitives |
| Icons, Motion & Notifications | `lucide-react`, `framer-motion`, `sonner`, `next-themes` | `^1.17.0`, `^12.42.2`, `^2.0.7`, `^0.4.6` | Icons, reduced-motion-aware `MotionProvider`, bottom-right toast alerts, class-based dark/light theme |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod`, `@siklo/shared-schemas` | `^7.79.0`, `^5.4.0`, `^4.4.3`, `workspace:*` | Client forms validated with Zod schemas re-exported or extended from `@siklo/shared-schemas` |
| Data Fetching & Real-Time | `@tanstack/react-query`, `axios`, `socket.io-client` | `^5.101.0`, `^1.18.0`, `^4.8.3` | Query caching (`staleTime: 60s`, `retry: 1`), `withCredentials: true` HTTP client, single shared `SocketProvider` |
| Media & Date Utilities | `react-easy-crop` | `^6.2.3` | Client-side avatar crop to 400x400 JPEG (`cropImage.ts`); relative dates use native `Intl.RelativeTimeFormat` (`date-fns` removed) |

### 4.2 Backend (`apps/api`)
| Layer | Package(s) | Verified Version(s) | Role & Notes |
| --- | --- | --- | --- |
| Core Runtime | `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `express`, `@nestjs/config`, `rxjs`, `reflect-metadata` | `^11.0.1`, `^11.0.1`, `^11.0.1`, `^5.2.1`, `^4.0.4`, `^7.8.1`, `^0.2.2` | NestJS 11 on Express 5 with `bodyParser: false` in `NestFactory.create` and custom tiered JSON limits in `configureApp` |
| Persistence & Driver | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` | `^7.8.0`, `^7.8.0`, `^7.8.0`, `^8.21.0` | Prisma 7 generated client (`apps/api/src/generated/prisma`, CJS) via `PrismaPg` adapter |
| Auth & Cookies | `@nestjs/jwt`, `bcrypt`, `cookie`, `cookie-parser` | `^11.0.2`, `^6.0.0`, `^2.0.1`, `^1.4.7` | HS256 JWT (`1d` expiry) stored in `HttpOnly` `access_token` cookie; 10-round `bcrypt` password hashing |
| Real-Time WebSockets | `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io` | `^11.1.28`, `^11.1.28`, `^4.8.3` | Cookie-authenticated Socket.IO gateway with `user_<id>` and `<groupId>` rooms (single-node in-memory adapter) |
| Rate Limiting & Cache Infra | `ioredis`, `rate-limiter-flexible` | `^6.0.0`, `^11.2.1` | Redis client (`maxRetriesPerRequest: 2`, `enableOfflineQueue: false`, `connectTimeout: 3000`) powering `RateLimitService` (`RateLimiterRedis` + `RateLimiterMemory` fallback) and `/health` probe |
| AI SDK & Providers | `ai`, `@ai-sdk/google`, `ollama-ai-provider-v2` *(dev, lazy-imported)* | `^7.0.19`, `^4.0.11`, `^4.0.1` | Vercel AI SDK v7 `generateText` (`maxOutputTokens: 1024`, `25s` timeout) with Google `gemini-2.0-flash` (prod) and dynamically imported Ollama `qwen3:4b` (non-prod) |
| Object Storage (Parked Post-MVP) | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` | `^3.1141.0`, `^3.1141.0` | Parked in `S3Service` (`S3Module`); no HTTP controller wired |
| Validation & Testing | `zod`, `@siklo/shared-schemas`, `jest`, `supertest`, `ts-jest` | `^4.4.3`, `workspace:*`, `^30.0.0`, `^7.0.0`, `^29.2.5` | `ZodValidationPipe` validation; Jest 30 unit & Supertest E2E suites |

## 5. Backend Architecture (`apps/api`)

### 5.1 NestJS Module Dependency Map

`AppModule` (`apps/api/src/app.module.ts`) registers `ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env', validate: (config) => envSchema.parse(config) })`, 4 infrastructure/database modules (`PrismaModule`, `S3Module`, `RedisModule`, `RateLimitModule`), and all `11` feature modules (`UsersModule`, `AuthModule`, `GroupsModule`, `PaymentsModule`, `TokenModule`, `AiModule`, `WebsocketModule`, `ActivityModule`, `NotificationsModule`, `HealthModule`, `InvitesModule`). (`UploadsModule` was removed.)

```mermaid
flowchart LR
  AppModule["AppModule"]
  ConfigModule["ConfigModule (Global)"]
  PrismaModule["PrismaModule (@Global)"]
  S3Module["S3Module (@Global - Parked Post-MVP)"]

  RedisModule["RedisModule"]
  RateLimitModule["RateLimitModule"]
  TokenModule["TokenModule (Global JwtModule)"]
  WebsocketModule["WebsocketModule"]

  AuthModule["AuthModule"]
  UsersModule["UsersModule"]
  ActivityModule["ActivityModule"]
  NotificationsModule["NotificationsModule"]
  GroupsModule["GroupsModule"]
  InvitesModule["InvitesModule"]
  PaymentsModule["PaymentsModule"]
  AiModule["AiModule"]
  HealthModule["HealthModule"]

  AppModule --> ConfigModule
  AppModule --> PrismaModule
  AppModule --> S3Module
  AppModule --> RedisModule
  AppModule --> RateLimitModule
  AppModule --> TokenModule
  AppModule --> WebsocketModule
  AppModule --> AuthModule
  AppModule --> UsersModule
  AppModule --> ActivityModule
  AppModule --> NotificationsModule
  AppModule --> GroupsModule
  AppModule --> InvitesModule
  AppModule --> PaymentsModule
  AppModule --> AiModule
  AppModule --> HealthModule

  RedisModule --> ConfigModule
  RateLimitModule --> RedisModule
  TokenModule --> ConfigModule
  WebsocketModule --> TokenModule

  AuthModule --> TokenModule
  AuthModule --> RateLimitModule
  AuthModule --> WebsocketModule

  UsersModule --> AuthModule
  UsersModule --> RateLimitModule
  UsersModule --> WebsocketModule

  ActivityModule --> WebsocketModule
  NotificationsModule --> WebsocketModule

  GroupsModule --> ActivityModule
  GroupsModule --> NotificationsModule
  GroupsModule --> WebsocketModule

  InvitesModule --> GroupsModule
  InvitesModule --> UsersModule
  InvitesModule --> NotificationsModule
  InvitesModule --> ActivityModule

  PaymentsModule --> ActivityModule
  PaymentsModule --> GroupsModule
  PaymentsModule --> NotificationsModule

  AiModule --> RateLimitModule
  HealthModule --> RedisModule
```

### 5.2 Complete NestJS Module Inventory

| Module | Layer / Scope | Providers & Services | Exports | Maturity | Source Path |
| --- | --- | --- | --- | --- | --- |
| `PrismaModule` | Database (`@Global`) | `PrismaService` (`PrismaClient` + `PrismaPg` pool) | `PrismaService` | Implemented & Active | `apps/api/src/database/prisma.module.ts` |
| `RedisModule` | Infrastructure | `RedisService` (`ioredis`) | `RedisService` | Implemented & Active | `apps/api/src/infrastructure/redis/redis.module.ts` |
| `RateLimitModule` | Infrastructure (`@Global`) | `RateLimitService` (`RateLimiterRedis` + `RateLimiterMemory`) | `RateLimitService` | Implemented & Active | `apps/api/src/infrastructure/rate-limit/rate-limit.module.ts` |
| `S3Module` | Infrastructure (`@Global`) | `S3Service` (`S3Client` with `WHEN_REQUIRED` checksums + presigner) | `S3Service` | Implemented & Active | `apps/api/src/infrastructure/s3/s3.module.ts` |
| `UploadsModule` | Feature (`@Global`) | `UploadsController`, `UploadsService` (`POST /uploads/presign`, S3 object validation) | `UploadsService` | Implemented & Active | `apps/api/src/modules/uploads/uploads.module.ts` |
| `TokenModule` | Feature (Global JWT) | `TokenService`, `JwtModule.registerAsync` | `TokenService` | Implemented & Active | `apps/api/src/modules/token/token.module.ts` |
| `AuthModule` | Feature | `AuthController`, `AuthService`, `AuthRepository` | `AuthService` | Implemented & Active | `apps/api/src/modules/auth/auth.module.ts` |
| `UsersModule` | Feature | `UsersController`, `UsersService`, `UsersRepository` | `UsersService` | Implemented & Active | `apps/api/src/modules/users/users.module.ts` |
| `GroupsModule` | Feature | `GroupsController`, `GroupsRepository`, `GroupsCoreService`, `GroupsCycleService`, `GroupsMembersService`, `GroupsTurnsService` | All 4 `Groups*Service` providers | Implemented & Active | `apps/api/src/modules/groups/groups.module.ts` |
| `PaymentsModule` | Feature | `PaymentsController`, `PaymentsRepository`, `PaymentsSubmissionService`, `PaymentsScheduleService`, `PaymentsPayoutService` | All 3 `Payments*Service` providers | Implemented & Active | `apps/api/src/modules/payments/payments.module.ts` |
| `InvitesModule` | Feature | `InvitesController`, `InvitesService`, `InvitesRepository` | `InvitesService` | Implemented & Active | `apps/api/src/modules/invites/invites.module.ts` |
| `ActivityModule` | Feature | `ActivityController`, `ActivityService`, `ActivityRepository` | `ActivityService` | Implemented & Active | `apps/api/src/modules/activity/activity.module.ts` |
| `NotificationsModule` | Feature | `NotificationsController`, `NotificationsService`, `NotificationsRepository` | `NotificationsService` | Implemented & Active | `apps/api/src/modules/notifications/notifications.module.ts` |
| `WebsocketModule` | Feature | `WebsocketGateway`, `WebsocketService` | `WebsocketService` | Implemented & Active | `apps/api/src/modules/websocket/websocket.module.ts` |
| `AiModule` | Feature | `AiController`, `AiService`, `AiToolRegistry` | None | Backend-Enforced / UI Coming Soon (`PREMIUM` gated) | `apps/api/src/modules/ai/ai.module.ts` |
| `HealthModule` | Feature | `HealthController` | None | Implemented & Active | `apps/api/src/modules/health/health.module.ts` |

### 5.3 Layered Pattern & Shared Cross-Cutting Primitives
- **Request Pipeline (`apps/api/src/main.ts`):** `configureApp` reads `TRUST_PROXY` (`0..5`, default `0`), disables `x-powered-by`, attaches security headers (including CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and production `Strict-Transport-Security`), configures strict CORS (`FRONTEND_URL` origin, `credentials: true`), parses cookies (`cookieParser()`), enforces origin verification on unsafe HTTP methods (any method not in `GET`/`HEAD`/`OPTIONS`), applies uniform `100kb` JSON and `urlencoded({ extended: false, limit: '100kb' })` limits, and registers the global `HttpExceptionFilter`.
- **Internal Module Layering:** Controllers handle HTTP routing, `JwtAuthGuard`, `RateLimitGuard`/`@RateLimitPolicy`, `ParseUUIDPipe`, and `ZodValidationPipe`; services enforce authorization, transactions (`PrismaService.$transaction`), and post-commit broadcasts (`ActivityService`, `NotificationsService`, `WebsocketService`); repositories encapsulate Prisma queries and raw PostgreSQL `FOR UPDATE` row locks (`lockUserForUpdate` -> `lockGroupForUpdate`).
- **Common Utilities (`apps/api/src/commons/`):** `JwtAuthGuard`, `RateLimitGuard`, `@CurrentUser()`, `@RateLimitPolicy()`, `ZodValidationPipe`, `HttpExceptionFilter`, `TooManyRequestsException`, `buildErrorResponse`, `normalizeOrigin`, `computeNextPayoutee`, `generateInviteCode`, and `SIKLO_SYSTEM_PROMPT`. (`computeGroupCompletion` now lives in `@siklo/shared-schemas`.)

## 6. Frontend Architecture (`apps/web`)

### 6.1 App Router & Protected Route Model
`apps/web/src/app/` organizes pages into public routes and an authenticated `(protected)` route group:

| Route Scope | App Router Paths | Auth & Layout Behavior | Source Path |
| --- | --- | --- | --- |
| Public Routes | `/`, `/signin`, `/signup`, `/forgot-password`, `/about`, `/features`, `/how-it-works`, `/pricing`, `/help`, `/policy` | Wrapped only by root layout (`apps/web/src/app/layout.tsx`) | `apps/web/src/app/` |
| Protected Routes (`(protected)`) | `/dashboard`, `/group`, `/group/create`, `/group/[groupId]`, `/invites`, `/assistance`, `/chat`, `/settings` | Guarded client-side by `useAuthGuard()` inside `apps/web/src/app/(protected)/layout.tsx`; mounts `DashboardClientLayout` (`SocketProvider`, `DashboardSidebar`, `DashboardMobileHeader`, `NotificationSheet`, `useNotificationSocket`) | `apps/web/src/app/(protected)/layout.tsx` |

> [!NOTE]
> `apps/web` does **not** use a Next.js server `middleware.ts` (or `proxy.ts`). Authentication enforcement relies on `useAuthGuard()` calling `GET /users/me` (`useGetCurrentName`), paired with the Axios 401 response interceptor (`apps/web/src/shared/lib/axios.ts`) that redirects protected routes to `/signin` when a session cookie expires or is invalid.

### 6.2 Provider Stack & Feature-Module Organization
- **Root Provider Stack (`apps/web/src/app/layout.tsx`):**
  1. `TanstackQueryProvider` (`apps/web/src/shared/providers/TanstackQueryProvider.tsx`) — creates a per-mount `QueryClient` with `staleTime: 60_000` ms (`1` minute) and `retry: 1`.
  2. `ThemeProvider` (`apps/web/src/shared/providers/ThemeProvider.tsx`) — wraps `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`).
  3. `MotionProvider` (`apps/web/src/shared/motion/MotionProvider.tsx`) — respects OS reduced-motion preferences alongside `RouteProgressBar` and `RouteTransition`.
  4. `Toaster` (`sonner`) — global toast portal at `bottom-right`.
- **Feature Modules (`apps/web/src/features/`):** 17 vertical feature directories (`about`, `auth`, `chat`, `dashboard`, `features`, `groups`, `help-support`, `hero`, `howitworks`, `invite`, `notifications`, `payments`, `policy`, `pricing`, `settings`, `support`, `users`). Complex domains follow strict layer separation into `api/` (Axios callers), `hooks/` (TanStack Query / form controllers), `components/` & `ui/` (presentation), `constants/`, `types/`, `utils/`, and `validator/`.
- **Shared Frontend Layer (`apps/web/src/shared/`):** Houses `lib/axios.ts`, `config/url.ts`, `constants/` (`financial-workflow.constants.ts`, `subscription-plan.constants.ts`, `nav.constants.ts`, `navigation-motion.constants.ts`, `avatar.constants.ts`), `components/` (`ui/`, `inputs/`, `overdrive/`, `delight/`, `workflow/`, `nav/`, `footer/`, `loader/`), `motion/`, `providers/`, `types/`, and `utils/`.

## 7. Shared Schema Build Pipeline (`@siklo/shared-schemas`)

```mermaid
flowchart LR
  SourceTS["packages/shared-schemas/src/*.ts (Zod v4 + Domain Constants & Calculators)"]
  TscBuild["pnpm shared:build (tsc -> packages/shared-schemas/dist/)"]
  WebConsume["apps/web imports '@siklo/shared-schemas' (Next.js / Bundler)"]
  ApiBuildConsume["apps/api build & runtime imports dist/index.js (NodeNext)"]
  JestAlias["apps/api Jest & E2E moduleNameMapper -> src/index.ts directly"]

  SourceTS --> TscBuild
  TscBuild --> WebConsume
  TscBuild --> ApiBuildConsume
  SourceTS -.->|"Test-Only Bypass (moduleNameMapper)"| JestAlias
```

- **Build Output Requirement:** `packages/shared-schemas/package.json` exposes `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`, and `"exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } }`.
- **Operational Impact:** Both `apps/web` and `apps/api` (in `dev` and `prod` builds) resolve `@siklo/shared-schemas` from compiled `dist/` artifacts. Any edit inside `packages/shared-schemas/src/` requires running `pnpm shared:build` before running `pnpm api:build`, `pnpm web:build`, or starting runtime servers. (Only Jest unit/E2E configs in `apps/api/package.json` and `apps/api/test/jest-e2e.json` bypass `dist/` via `moduleNameMapper` pointing to `packages/shared-schemas/src/index.ts`.)

## 8. Development, Production & CI Deployment Topology

### 8.1 Environment & Compose Comparison

| Dimension | Local Dev (`docker-compose.yaml`) | Production Compose (`docker-compose.prod.yaml`) | CI Pipeline (`.github/workflows/ci.yml`) |
| --- | --- | --- | --- |
| **PostgreSQL** | `postgres:16-alpine` (`siklo-postgres`, host `127.0.0.1:5433:5432`, DB `siklo_dev`, volume `siklo_pgdata`) | `postgres:16-alpine` (internal `5432`, required env vars `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `pg_isready` healthcheck, volume `siklo_pgdata`) | Not provisioned (unit tests mock Prisma) |
| **Redis** | `redis:7-alpine` (`siklo-redis`, host `127.0.0.1:6379:6379`, `redis-cli ping` healthcheck, ephemeral) | `redis:7-alpine` (persistent volume `siklo_redisdata`, `redis-cli ping` healthcheck) | Not provisioned (unit tests mock Redis) |
| **Backend API (`apps/api`)** | Runs on host via `pnpm api:dev` (NestJS watch mode, Port `3001`) | Multi-stage `apps/api/Dockerfile` (`node:24-alpine`, `pnpm --filter api deploy --prod`, `USER node`, `CMD ["node", "dist/src/main.js"]`, Port `3001`); `docker-compose.prod.yaml` runs a one-shot `migrate` service before `api`, forwards `TRUST_PROXY` (default `0`), and defines HTTP healthcheck `fetch('http://127.0.0.1:3001/health')` | Runs `pnpm shared:build`, `pnpm --filter shared-schemas test`, `prisma generate`, `eslint`, `pnpm --filter api test`, `pnpm --filter api test:e2e`, `pnpm api:build`, plus `migration-check` (`postgres:16-alpine` `prisma validate` + `prisma migrate deploy`) |
| **Web App (`apps/web`)** | Runs on host via `pnpm web:dev` (Next.js dev, Port `3000`) | Multi-stage `apps/web/Dockerfile` (`node:24-alpine`, build args `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WEBSOCKET_URL`, `NEXT_PUBLIC_S3_ORIGIN`, & `BUILD_STANDALONE="true"`, copies `.next/standalone`, `.next/static`, `public`, `USER node`, `CMD ["node", "server.js"]`, Port `3000`) | Runs `pnpm web:lint`, `pnpm web:build` |
| **AI Provider** | Ollama (`qwen3:4b` at `http://localhost:11434/api`) | Google Gemini (`gemini-2.0-flash`, requires `GOOGLE_GENERATIVE_AI_API_KEY`) | Mocked in tests |
| **Triggers / Deployment** | Developer manual execution | Manual `docker compose -f docker-compose.prod.yaml up` | GitHub Actions on `push` (`master`, `features/*`) & `pull_request` (`master`) |

### 8.2 Practical Deployment Decisions Still Open
- **Production hosting & TLS proxy:** Not committed in repo (external HTTPS reverse proxy required for `secure: true`, `sameSite: 'none'` cookies; `docker-compose.prod.yaml` forwards `TRUST_PROXY`, default `0`).
- **Production `prisma migrate deploy` step:** CI runs `prisma migrate deploy` in `migration-check`, and `docker-compose.prod.yaml` runs a one-shot `migrate` service (`target: builder`) before `api` starts (the `apps/api/Dockerfile` runner stage itself does not run migrations).
- **Horizontal scaling:** Currently single-node Socket.IO in-memory rooms (add `@socket.io/redis-adapter` only if running multiple API replicas).

## 9. Traceability to Architecture Decision Records

Core design choices encoded in this architecture are documented in [Architecture Decisions](../engineering/decisions.md):

| ADR ID | Decision Summary | Primary Architectural Impact |
| --- | --- | --- |
| `ADR-001` | Non-custodial shared ledger model (0% platform cuts, 4-stage lifecycle) | Eliminates custodial payment gateways; models proofs and round disbursements on ledger |
| `ADR-002` | `pnpm` monorepo with `@siklo/shared-schemas` (Zod v4) shared across Next.js 16 & NestJS 11 | Single contract source for validation, limits, enums, and calculators |
| `ADR-003` | `HttpOnly` cookie JWT + DB `sessionVersion` (no separate refresh token table) | Stateless JWT verification paired with DB `sessionVersion` revocation check |
| `ADR-004` | Prisma 7 with `@prisma/adapter-pg`, `DIRECT_URL`, and PostgreSQL `FOR UPDATE` locks | Separates pooled runtime (`DATABASE_URL`) from CLI migrations (`DIRECT_URL`) and serializes critical writes |
| `ADR-005` | Redis-backed rate limiting (memory fallback) + single-socket room sync | `13` config-driven `RateLimiterRedis` + `RateLimiterMemory` buckets and single `SocketProvider` |
| `ADR-006` | Cash-first onboarding & organizer payment-account gating for digital channels | Enables immediate `CASH` circle creation while gating `E_WALLET`/`BANK_TRANSFER` on configured accounts |
| `ADR-007` | Modular service decomposition (`groups-*` & `payments-*` sub-services) | `4` cohesive `groups` services (`GroupsCycleService` extracted) and `3` `payments` services (`PaymentsManagementService` folded into `PaymentsScheduleService`) |
| `ADR-008` | Manual support-assisted account recovery (`/forgot-password`) | Intentional `support@siklo.ph` manual recovery avoiding unbuilt email infrastructure |
| `ADR-009` | Environment-switched AI provider (`qwen3:4b` Ollama dev lazy-imported vs `gemini-2.0-flash` prod, `PREMIUM`-gated) | Zero-cost local dev LLM paired with production Gemini 2.0 Flash (`1024` tokens, `25s` timeout) |
| `ADR-010` | Direct-to-S3 presigned uploads (`{resources}/{userId}/{category}/{uuid}.{ext}`) & uniform `100kb` limit | Active `UploadsModule` + `S3Service` presign/validation/signing replacing `8mb` base64 JSON payloads |

## 10. Remaining Architectural Scale Limits (Post-MVP)

Most earlier realignment drift (`UploadsModule`, `cycleDuration` `52` vs `10`, dual client sockets, CI E2E/migration gaps, `README.md` drift, missing `TRUST_PROXY`, missing `lockUserForUpdate`) has been resolved. Remaining deliberate MVP boundaries:

1. **Inline Base64 Media Storage (`S3Module` Parked):** Base64 data URLs (`<= 7_000_000` / `2_000_000` chars, magic-byte checked and EXIF-stripped via `<canvas>`) persist in PostgreSQL `TEXT` columns until S3 presigned uploads are activated Post-MVP.
2. **Single-Node WebSocket Adapter:** `WebsocketGateway` uses Socket.IO's default in-memory adapter without `@socket.io/redis-adapter`; multi-instance horizontal scaling requires adding a Redis pub/sub adapter.
3. **Frontend & Live Service Integration Testing:** Automated component/browser tests (`apps/web`) and live PostgreSQL/Redis integration suites are deferred Post-MVP (see [Testing Strategy](../engineering/testing-strategy.md)).
4. **Dockerfiles Out of Scope for Current Gap Closure:** Docker parity items are tracked separately from app stabilization.
