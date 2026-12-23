# Siklo API (`apps/api`)

Private (`UNLICENSED`) NestJS 11 REST API and Socket.IO gateway for Siklo.

## Prerequisites

Run these from the repository root (see [root `README.md`](../../README.md) for full setup and environment variables):

```bash
pnpm install
pnpm shared:build
docker compose up -d
pnpm --filter api exec prisma generate
pnpm --filter api exec prisma migrate deploy
```

Configure `apps/api/.env` matching `src/configs/env.schema.ts` before starting (`DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_TOKEN`, `FRONTEND_URL`, `REDIS_URL`, and `GOOGLE_GENERATIVE_AI_API_KEY` in production).

## Scripts

Run with `pnpm --filter api <script>` (or root shortcuts `pnpm api:dev`, `pnpm api:build`, `pnpm api:lint`):

- `start:dev` — Watch mode on `PORT` (default `3001`)
- `build` — Compile to `dist/` (`nest build`)
- `start:prod` — Run compiled server (`node dist/src/main`)
- `lint` / `lint:fix` — ESLint check / auto-fix
- `test` — Jest unit tests (`src/**/*.spec.ts`)
- `test:e2e` — Supertest HTTP pipeline suite (`test/app.e2e-spec.ts`)
- `test:cov` — Jest coverage report

## Architecture & Contracts

- Deployment uses `apps/api/Dockerfile` and `docker-compose.prod.yaml` (Node `24`).
- One-page app overview & locked decisions: [docs/README.md](../../docs/README.md)
- Feature map & active next slice: [docs/feature-map.md](../../docs/feature-map.md) · [docs/next-feature.md](../../docs/next-feature.md)
- Historical reference docs (archived): [docs/archive/](../../docs/archive/)
