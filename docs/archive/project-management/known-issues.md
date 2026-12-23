# Known Issues & Gaps

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-22 |
| **Source of Truth** | `apps/api/src/**`, `apps/api/Dockerfile`, `apps/web/src/**`, `docker-compose.prod.yaml`, `apps/api/package.json`, `.github/workflows/ci.yml` |
| **Related Docs** | [Documentation Hub](../README.md), [Backlog](./backlog.md), [Changelog](./changelog.md), [MVP Scope](../product/mvp-scope.md), [Security Architecture](../architecture/security.md) |

Real open gaps left in the live codebase come first. Earlier stabilization issues (`ISS-001`–`ISS-020`, committed across `385161e`–`3284b29`) are archived in Section 2 so they don't look like active bugs.

> **Not bugs (intentional MVP choices):** `PRO`/`PREMIUM` marked `Coming Soon`, manual `/forgot-password` and account deletion via `support@siklo.ph`, cash-first group defaults, non-custodial `0%` fee workflow, and `organizer.contactNumber` shared with group members in `GET /groups/:id` (`GroupInfoOrganizerSection`).

---

## 1. Real Open Gaps Right Now

*No open `GAP-*` items remain.*

Resolved on `2026-12-20` (uncommitted): `GAP-001` (removed `referenceNumber`, `rejectionReason`, `disbursementReferenceNumber`, and `receiptNotes` from new `Activity.description` writes; private payer rejection notification preserved), `GAP-002` (Stage 3 payout button labels updated to reflect `DISBURSED` before Stage 4 completion), `GAP-003` (`TRUST_PROXY` forwarded and one-shot `migrate` service added to `docker-compose.prod.yaml`).

Resolved on `2026-12-22` (uncommitted): `GAP-004` (`GAP-004b` added `"files": ["dist"]` to `packages/shared-schemas/package.json` and removed the redundant `cp -r` fallback copy in `apps/api/Dockerfile`; `GAP-004c` aligned `apps/api/package.json` `lint`/`lint:fix` globs with CI; `S3Module`/`S3Service` wired end-to-end via `UploadsModule` `POST /uploads/presign`, `{resources}/{userId}/{category}/{uuid}.{ext}` keys, server-side S3 size/MIME/magic-byte validation, read-side signing after peer redaction, upload-on-submit frontend flows, and CSP `NEXT_PUBLIC_S3_ORIGIN` — completing `BL-POST-005c`), and `GAP-005` UI branches (removed unemitted `PAYMENT_OVERDUE`, `PENALTY_APPLIED`, and `REMINDER` branches from `activity.constants.ts` and `notification.mapper.ts`; PostgreSQL/shared-schema enums kept reserved for `BL-POST-005b`).

---

## 2. Closed Issues Archive (`ISS-001`–`ISS-020`)

All 20 issues from the stabilization realignment are implemented in commits `385161e`–`3284b29` (qualifiers noted where part of an item is intentionally deferred or still open in Section 1):

| ID | Priority | Original Issue | Resolution Outcome |
| --- | --- | --- | --- |
| `ISS-001` | P0 | Redis fail-open rate limiting, missing route limits, AI quota before plan gate | **Resolved:** `12` config-driven buckets with `RateLimiterMemory` fallback (`rejectIfRedisNotReady: true`); `AiService` checks `PREMIUM` before quota. |
| `ISS-002` | P0 | Missing CSP, bare Origin `403`, prod cookie TLS requirement | **Resolved:** API + Web CSP & security headers added, Origin `403` uses `buildErrorResponse`, TLS requirement documented (`TRUST_PROXY` forwarded `2026-12-20`, uncommitted — `GAP-003`). |
| `ISS-003` | P0 | Email change without re-auth; `inviteCode`/peer account leaks | **Resolved:** Email change requires `currentPassword` + `sessionVersion++` + WS disconnect; `inviteCode`, peer `paymentAccounts`, and proof/ref/rejection/disbursement fields redacted on `Group`/`Payment`/`Round`; new `Activity.description` writes omit ref/reason/notes (`2026-12-20`, uncommitted — `GAP-001`; `organizer.contactNumber` intentionally shown to members). |
| `ISS-004` | P0 | Cross-group join race, pre-tx payout lookup, resubmission & slot compaction | **Resolved:** `User -> Group` `FOR UPDATE` locking, payout round check inside `$transaction`, CAS `resubmitPaymentRecord`, sparse `FREECHOOSING` compaction logged & warned in UI. |
| `ISS-005` | P0 | Restrictive FKs, WS missing `Origin`, single-node adapter | **Resolved for single-node MVP:** `7` `onDelete: Cascade` FKs; WS rejects mismatched `Origin` (and missing `Origin` in prod; allowed in non-prod). Multi-node Redis adapter deferred (`BL-POST-005`). |
| `ISS-006` | P1 | `cycleDuration` schema cap `52` vs `10` | **Resolved:** Enforced at `10` in Zod, UI, and PostgreSQL `CHECK`. |
| `ISS-007` | P1 | AI draft link opened blank `/group/create`; `500` on AI errors | **Resolved:** `sessionStorage` draft handoff (`ChatWorkspace` -> `useCreateGroupController`); `AiService` maps `429`/`503`, `25s` timeout, `maxOutputTokens: 1024`. |
| `ISS-008` | P1 | Empty `UploadsModule` & `8mb` base64 media mismatch | **Resolved:** Direct-to-S3 presigned uploads (`UploadsModule` + `S3Service`), `{resources}/{userId}/{category}/{uuid}.{ext}` keys, server-side S3 size/MIME/magic-byte verification, `<canvas>` EXIF stripping, and uniform `100kb` JSON limit (`GAP-004` & `BL-POST-005c` closed `2026-12-22`, uncommitted). |
| `ISS-009` | P1 | Multi-cycle payout copy, legacy `"PAID"` checks, dead `onOpenPay`, organizer slot button | **Resolved:** Multi-cycle check, `onOpenPay`, organizer slot block, and Stage 3 `"Complete Group"` button label fixed (`2026-12-20`, uncommitted — `GAP-002`). |
| `ISS-010` | P1 | Delete-group mismatch, `isMembersFull`, `"EXPIRED"`, `nearest-due`, pending invites | **Resolved for MVP:** `hasMinimumMembersToStart`, `deleteGroup` matches UI, `CANCELLED` aligned, `startGroupCycle` & `removeMember` cancel `PENDING` invites, `nearest-due` uses `calculateContributionDue`. Manual sent-invite cancel UI deferred. |
| `ISS-011` | P1 | Missing `--color-warning-border`, `seed` prop, custom modals, footer links | **Resolved:** Tokens added, `GroupAnnouncementDialog`/`AvatarCropModal` use `Dialog` (one raw `Cancel` button remains in `AvatarCropModal`), `Footer` public-only, `MANUAL` default consistent. |
| `ISS-012` | P1 | Dual Socket.IO connections, missing `leave-group`, `url.ts` mismatch | **Resolved:** Single `SocketProvider`, `leave-group` on unmount, `url.api` localhost fallback. |
| `ISS-013` | P2 | Missing E2E in CI, `shared-schemas` tests, controller specs | **Resolved for API/Schemas:** `36` API unit specs, `1` mocked E2E spec, `schemas.test.mjs`, and `migration-check` in CI. Web tests, live DB/Redis integration tests, and `coverageThreshold` deferred ([Testing Strategy](../engineering/testing-strategy.md)). |
| `ISS-014` | P2 | Redis image drift & prod compose env pass-throughs | **Resolved:** Both compose files run `redis:7-alpine`; prod passes `AWS_*`, `NEXT_PUBLIC_WEBSOCKET_URL`, `TRUST_PROXY`, and runs one-shot `migrate` (`2026-12-20`, uncommitted — `GAP-003`). |
| `ISS-015` | P2 | Weak backend TS/ESLint config | **Resolved:** `noImplicitAny`, `strictBindCallApply`, `noFallthroughCasesInSwitch` enabled; `no-explicit-any: 'warn'`. |
| `ISS-016` | P3 | Stale root `README.md` | **Resolved:** Rewritten and synced. |
| `ISS-017` | P3 | `.gitignore` hid `docs/` | **Resolved:** Removed in `af3113c`; `docs/` tracked since `3284b29`. |
| `ISS-018` | P3 | Orphaned shared schemas & API-local DTOs | **Resolved:** `chatRequestSchema` moved to `@siklo/shared-schemas`; unused schemas & `Membership` legacy columns removed. |
| `ISS-019` | P1 | Participating `createGroup` skipped `3`-group cap | **Resolved:** Enforced in `GroupsCoreService.createGroup` with unit tests. |
| `ISS-020` | P3 | `contactNumber` used `/^\d{11}$/` | **Resolved:** Tightened to `/^09\d{9}$/` matching e-wallet validation. |
