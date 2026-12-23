# Siklo

> A non-custodial management platform for **paluwagan** — Filipino community-based savings and rotation circles (`0%` platform fee).

Siklo is a TypeScript monorepo helping organizers and members create paluwagan groups, coordinate member invitations and turn queues, verify manual cash/digital transfers via a four-stage payment workflow, and track real-time activity updates.

---

## Tech Stack

- **Monorepo:** `pnpm@12.4.2` workspaces, Node.js `24` (matches CI & Dockerfiles), TypeScript `5.x`
- **Frontend (`apps/web`):** Next.js `16` (App Router), React `19`, Tailwind CSS `4`, shadcn / `@base-ui/react`, React Hook Form + Zod, TanStack Query, Axios, `socket.io-client`
- **Backend (`apps/api`):** NestJS `11`, Express `5`, Prisma `7` (`@prisma/adapter-pg`), PostgreSQL `16`, Redis `7` (`rate-limiter-flexible` + `RateLimiterMemory` fallback), Socket.IO, `bcrypt`
- **Shared Contracts (`packages/shared-schemas`):** `@siklo/shared-schemas` (Zod v4 DTOs, limits, penalty math, payment-account helpers, raster magic-byte validation)

---

## Project Structure

```text
Siklo/
├── apps/
│   ├── web/                        # Next.js 16 App Router frontend
│   │   ├── src/app/                # Public marketing & dashboard App Router pages
│   │   ├── src/features/           # auth, groups, invite, payments, dashboard, chat, settings, + public pages
│   │   ├── src/shared/             # Shared UI primitives, Axios client, SocketProvider, config
│   │   └── Dockerfile
│   └── api/                        # NestJS 11 API + Socket.IO gateway
│       ├── src/modules/            # auth, users, groups, invites, payments, activity, notifications, uploads, ai, health, token, websocket
│       ├── src/infrastructure/     # rate-limit, redis, s3 (presigned uploads)
│       ├── src/commons/            # Guards, pipes, filters, decorators, exceptions, context, helpers
│       ├── src/configs/            # env.schema.ts
│       ├── prisma/                 # schema.prisma, migrations
│       ├── prisma.config.ts        # Prisma CLI config (uses DIRECT_URL)
│       └── test/                   # Supertest HTTP integration suite (jest-e2e)
├── packages/
│   └── shared-schemas/             # @siklo/shared-schemas Zod validation & domain utilities
├── docs/                           # Lean 3-file docs (README, feature-map, next-feature) + archive/
├── .github/workflows/ci.yml        # GitHub Actions CI + Prisma Postgres migration verification
├── docker-compose.yaml             # Local PostgreSQL 16 & Redis 7 backing services
├── docker-compose.prod.yaml        # Full multi-container production stack
└── AGENTS.md                       # Repository conventions and engineering guidelines
```

---

## Prerequisites

| Dependency | Version | Notes |
| --- | --- | --- |
| **Node.js** | `24.x` | Matches `.github/workflows/ci.yml` and Dockerfiles (no `engines` floor pinned) |
| **pnpm** | `12.4.2` | Enable via `corepack enable` |
| **PostgreSQL** | `16+` | Included in `docker-compose.yaml` (`127.0.0.1:5433`) |
| **Redis** | `7+` | Included in `docker-compose.yaml` (`127.0.0.1:6379`) |

---

## Installation & Setup

```bash
corepack enable
pnpm install
pnpm shared:build
```

Start local PostgreSQL and Redis containers (optional if using local instances):

```bash
docker compose up -d
```

Generate the Prisma client and apply database migrations:

```bash
pnpm --filter api exec prisma generate
pnpm --filter api exec prisma migrate deploy
```

> Run `pnpm shared:build` after editing files in `packages/shared-schemas`, and re-run `pnpm --filter api exec prisma generate` after modifying `apps/api/prisma/schema.prisma`.

---

## Environment Variables

### Backend (`apps/api/.env`)

Validated on startup via `apps/api/src/configs/env.schema.ts`:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Always | PostgreSQL connection URL used at runtime by `@prisma/adapter-pg` |
| `DIRECT_URL` | Always | Direct PostgreSQL connection URL used by Prisma CLI (`prisma.config.ts`) |
| `JWT_ACCESS_TOKEN` | Always | Secret (`>= 32` characters) signing the `access_token` HttpOnly cookie JWT |
| `FRONTEND_URL` | Always | Allowed browser origin for CORS, unsafe-method Origin guard, and Socket.IO |
| `REDIS_URL` | Always | Redis connection string (e.g. `redis://127.0.0.1:6379`) |
| `NODE_ENV` | Optional | `development` (default), `test`, or `production` |
| `PORT` | Optional | API listen port (default `3001`) |
| `TRUST_PROXY` | Optional | Number of trusted reverse-proxy hops (`0..5`, default `0`) for `req.ip` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | In `production` | Google Gemini API key; non-prod AI mode lazily imports local Ollama (`qwen3:4b`) |
| `AWS_ACCESS_KEY_ID` | In `production` (Optional in dev/test) | AWS credentials for S3 presigned uploads (`S3Service` / `UploadsModule`) |
| `AWS_SECRET_ACCESS_KEY` | In `production` (Optional in dev/test) | AWS credentials for S3 presigned uploads (`S3Service` / `UploadsModule`) |
| `AWS_REGION` | In `production` (Optional in dev/test) | AWS region for S3 bucket (`S3Service`) |
| `AWS_S3_BUCKET` | In `production` (Optional in dev/test) | Private AWS S3 bucket name for avatars and payment/payout proofs |

Authentication uses a single `HttpOnly` cookie (`access_token`) backed by `User.sessionVersion` for instant revocation — there is no `JWT_REFRESH_TOKEN`.

### Frontend (`apps/web/.env.local`)

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Base URL for Axios REST API requests |
| `NEXT_PUBLIC_WEBSOCKET_URL` | Falls back to `NEXT_PUBLIC_API_URL` | Socket.IO endpoint for `SocketProvider` |
| `NEXT_PUBLIC_S3_ORIGIN` | Optional (`""`) | S3 bucket origin (`https://<bucket>.s3.<region>.amazonaws.com`) allowed in web CSP `img-src` and `connect-src` |

---

## Running & Scripts

```bash
pnpm api:dev     # NestJS API in watch mode (port 3001)
pnpm web:dev     # Next.js web app in dev mode (port 3000)
```

| Root Script | Scope |
| --- | --- |
| `pnpm shared:build` | Compile `packages/shared-schemas` (`tsc`) |
| `pnpm web:dev` | Start Next.js development server |
| `pnpm web:build` | Build Next.js production bundle |
| `pnpm web:lint` | Run ESLint on `apps/web` |
| `pnpm api:dev` | Start NestJS development server |
| `pnpm api:build` | Build NestJS API (`nest build`) |
| `pnpm api:lint` | Run ESLint on `apps/api` (`src/**/*.ts` and `test/**/*.ts`, matching CI) |

Package-level checks:

```bash
pnpm --filter shared-schemas test
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api exec eslint "src/**/*.ts" "test/**/*.ts"
```

---

## Docker Compose

- **Local backing services (`docker-compose.yaml`):** Starts `postgres:16-alpine` (`127.0.0.1:5433:5432`) and `redis:7-alpine` (`127.0.0.1:6379:6379`) for host-run `api:dev` and `web:dev`.
- **Production stack (`docker-compose.prod.yaml`):** Builds and runs `postgres`, `redis`, a one-shot `migrate` service (`prisma migrate deploy`), `api` (`TRUST_PROXY`, default `0`), and `web`. Put an HTTPS-terminating reverse proxy in front of both services in production so browsers persist `access_token` cookies (`secure: true`, `sameSite: 'none'`).

---

## Database Schema Summary

`apps/api/prisma/schema.prisma` defines 8 models: `User`, `Group`, `Membership`, `Round`, `Payment`, `Activity`, `Notification`, and `Invite` with `21` PostgreSQL `CHECK` constraints, `7` cascading FKs, composite/partial indexes, and `36` migrations. See [`docs/README.md`](./docs/README.md#rough-data-model) for the compact data model overview (or [`apps/api/prisma/schema.prisma`](./apps/api/prisma/schema.prisma) as source of truth).

---

## Documentation

Siklo uses a lean 3-file documentation system in `docs/`:

- [`docs/README.md`](./docs/README.md) — One-page overview (who it's for, data model, locked decisions, non-goals, workflow)
- [`docs/feature-map.md`](./docs/feature-map.md) — Built core features + next 4 roadmap features
- [`docs/next-feature.md`](./docs/next-feature.md) — Short spec for the active ~1-day slice
- [`docs/archive/`](./docs/archive/) — Historical legacy docs (reference only)
