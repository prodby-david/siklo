# Siklo Web (`apps/web`)

Next.js 16 (App Router) and React 19 frontend for Siklo.

## Prerequisites

This app depends on `@siklo/shared-schemas` (`workspace:*`). Run from the repository root with `pnpm@12.4.2`:

```bash
pnpm install
pnpm shared:build
```

Optional `apps/web/.env.local`:

- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)
- `NEXT_PUBLIC_WEBSOCKET_URL` (falls back to `NEXT_PUBLIC_API_URL`)

## Scripts

Run from the root (`pnpm web:dev`, `pnpm web:build`, `pnpm web:lint`) or via `pnpm --filter web <script>`:

- `dev` — Start dev server on `http://localhost:3000` (entry page: `src/app/page.tsx`)
- `build` — Production build (`BUILD_STANDALONE=true` enables standalone Docker output)
- `start` — Serve production build
- `lint` — Run ESLint

## Stack Notes

- Fonts loaded in `src/app/layout.tsx` via `next/font/google`: `Plus_Jakarta_Sans`, `Bricolage_Grotesque`, and `JetBrains_Mono`.
- Production deployment uses `apps/web/Dockerfile` (`node:24-alpine`, standalone output) and `docker-compose.prod.yaml`.
- See [root `README.md`](../../README.md), [docs/README.md](../../docs/README.md), and [docs/feature-map.md](../../docs/feature-map.md).
