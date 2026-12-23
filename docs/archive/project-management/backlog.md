# Project Backlog

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-22 |
| **Source of Truth** | `docs/project-management/known-issues.md`, `docs/product/mvp-scope.md`, `docs/engineering/testing-strategy.md` |
| **Related Docs** | [Documentation Hub](../README.md), [Known Issues & Gaps](./known-issues.md), [Changelog](./changelog.md), [MVP Scope](../product/mvp-scope.md) |

Current priority: close the small list of real open gaps in Section 1 before starting any `BL-POST-*` features in Section 3. For day-to-day **MVP & Post-MVP feature tracking**, use [Product Backlog](./product-backlog.md).

---

## 1. Open Gaps to Fix Before Next Features

*All `GAP-001`–`GAP-005` items are closed.*

*(Closed on `2026-12-20`: `GAP-001`, `GAP-002`, and `GAP-003`. Closed on `2026-12-22`: `GAP-004` including Dockerfile fallback, API lint glob, and full S3 presigned uploads rollout `BL-POST-005c`, plus `GAP-005` dead UI enum branches — PostgreSQL/shared-schema enums kept reserved for `BL-POST-005b`. Minor optional polish/test gaps remain tracked in [Product Backlog](./product-backlog.md) `MVP-POL-02`–`04`.)*

---

## 2. Completed Realignment Summary (`BL-001`–`BL-020`)

All 20 realignment items (tracked across commits `385161e`–`3284b29`) are complete for MVP; details sit in [Known Issues & Gaps](./known-issues.md#2-closed-issues-archive-iss-001iss-020) and [Changelog](./changelog.md):

| ID | Linked Issue | Status | Outcome |
| --- | --- | --- | --- |
| `BL-001` | `ISS-001` | Done | `12` rate-limit buckets + `RateLimiterMemory` fallback; `PREMIUM` checked before AI quota. |
| `BL-002` | `ISS-002` | Done | API/Web CSP & headers; standardized Origin `403`; TLS cookie notes. |
| `BL-003` | `ISS-003` | Done | Email re-auth + `sessionVersion++`; `inviteCode` & peer `Group`/`Payment`/`Round` redaction (`GAP-001` closed `2026-12-20`, uncommitted). |
| `BL-004` | `ISS-004` | Done | `User -> Group` row locking, in-tx payout check, CAS resubmission, slot compaction warning. |
| `BL-005` | `ISS-005` | Done (single-node MVP) | `7` cascading FKs; WS Origin enforcement (required in prod). |
| `BL-006` | `ISS-006` | Done | `cycleDuration` capped at `10` across UI, Zod, and DB `CHECK`. |
| `BL-007` | `ISS-007` | Done | AI draft `sessionStorage` handoff + `429`/`503` mapping & timeout. |
| `BL-008` | `ISS-008` | Done | Direct-to-S3 presigned uploads (`UploadsModule` + `S3Service`), server-side S3 validation, `<canvas>` EXIF stripping, and uniform `100kb` limit (`GAP-004` closed `2026-12-22`, uncommitted). |
| `BL-009` | `ISS-009` | Done | Multi-cycle check, `onOpenPay`, organizer slot block, and Stage 3 button copy fixed (`GAP-002` closed `2026-12-20`, uncommitted). |
| `BL-010` | `ISS-010` | Done for MVP | `hasMinimumMembersToStart`, `deleteGroup` parity, `CANCELLED` & pending invite cleanup, `nearest-due` total math. |
| `BL-011` | `ISS-011` | Done | `--color-warning-border`, `Dialog` migration, public-only `Footer`, `MANUAL` default. |
| `BL-012` | `ISS-012` | Done | Single `SocketProvider`, `leave-group` on unmount, `url.api` alignment. |
| `BL-013` | `ISS-013` | Done for API/Schemas | `36` API specs, mocked `test:e2e`, `schemas.test.mjs`, CI `migration-check`. |
| `BL-014` | `ISS-014` | Done | `redis:7-alpine` in both compose files; `AWS_*`, `NEXT_PUBLIC_WEBSOCKET_URL`, `TRUST_PROXY`, and `migrate` wired (`GAP-003` closed `2026-12-20`, uncommitted). |
| `BL-015` | `ISS-015` | Done | Stricter `apps/api/tsconfig.json` flags; `no-explicit-any: 'warn'`. |
| `BL-016` | `ISS-016` | Done | Root `README.md` rewritten. |
| `BL-017` | `ISS-017` | Done | `docs/` un-ignored in `.gitignore` and committed (`3284b29`). |
| `BL-018` | `ISS-018` | Done | `chatRequestSchema` centralized; orphaned schemas & legacy `Membership` columns dropped. |
| `BL-019` | `ISS-019` | Done | Participating `createGroup` enforces `3`-group cap. |
| `BL-020` | `ISS-020` | Done | `contactNumber` tightened to `/^09\d{9}$/`. |

---

## 3. Next Features / Post-MVP Parking Lot

Do not start these until Section 1 is finished:

- **`BL-POST-001` — Paid Subscription Checkout (`PRO` ₱99/mo & `PREMIUM` ₱199/mo):** Billing integration, webhooks, upgrades/downgrades.
- **`BL-POST-002` — Automated Password-Reset & Transactional Emails:** Self-service reset tokens and email provider (replaces manual `support@siklo.ph` flow).
- **`BL-POST-003` — Exportable Cycle Reports:** CSV/PDF cycle ledger exports listed as `PLANNED` on `/pricing`.
- **`BL-POST-004` — Commercial Siklo AI Assistant Rollout:** Production launch of `/chat` for paying `PREMIUM` users.
- **`BL-POST-005` — S3 Presigned Uploads, Sent-Invite Cancel UI, Web/Live-DB Tests & Multi-Node WS:** Activate `S3Service` to retire `8mb` base64 JSON payloads; add organizer sent-invite list/cancel endpoint & UI; add `apps/web` tests (Vitest/Playwright) + live Postgres/Redis integration tests; add `@socket.io/redis-adapter` if scaling beyond one API node.
