# Siklo — MVP Scope & Guardrails

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/prisma/schema.prisma`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`, `apps/api/src/modules/**`, `packages/shared-schemas/src/**`, `apps/web/src/app/**`, `apps/web/src/features/**`, `.github/workflows/ci.yml` |
| **Related Docs** | [PRD](./prd.md), [Known Issues & Gaps](../project-management/known-issues.md), [Backlog](../project-management/backlog.md), [Testing Strategy](../engineering/testing-strategy.md) |

---

## 1. Purpose

This document defines what belongs in Siklo's **current MVP** and what stays **deferred** until the remaining real gaps in [Known Issues & Gaps](../project-management/known-issues.md) are closed. It prevents scope creep while finishing the working foundation.

---

## 2. In-Scope MVP (Live Today)

| Domain | Live Capability |
| --- | --- |
| **Auth & Sessions** | Sign-up (`POST /users`, `100kb`, no `avatarUrl`, `^09\d{9}$`), Sign-in (3 split login rate-limit buckets), Sign-out (`sessionVersion` CAS + WS disconnect), Password Change, `JwtAuthGuard` + WS `exp` disconnect. |
| **Profile & Payout Accounts** | Profile edit (`currentPassword` re-auth on email change) + `400x400` cropped avatar, GCash/Maya (`^09\d{9}$`) & Bank (`7–15` digits) accounts in `User.paymentAccounts`. |
| **Groups & Scheduling** | Cash-first creation (`maxCyclesPerGroup = 10`, participating `3`-group cap), digital gating, Participating vs Manager-Only Organizer + one-time fee, pre-start edit/delete (only when no other members remain), `MANUAL`/`RANDOM`/`FREECHOOSING`, pre-start member removal, `GroupsCycleService` cycle start & `computeGroupCompletion`. |
| **Onboarding & Invites** | 12-char `inviteCode` join, direct email invites (`/invites` deep link, accept/decline, stale `PENDING` invites cancelled on cycle start & member removal). |
| **4-Stage Financial Lifecycle** | Stage 1 submission (`<canvas>` EXIF-stripped, magic-byte checked), organizer self-attestation, UTC `23:59:59.999Z` penalty math + resubmission cap, Stage 2 verify/reject/resubmit, Stage 3 disburse, Stage 4 confirm receipt. |
| **Dashboard & Real-Time** | `/dashboard`, `/group`, `/group/[groupId]` Turn Queue, single `SocketProvider`, `activity.created`, `notification.created`, `PAYOUT` grouped under `"PAYMENT"`, reconnect-only invalidation. |
| **Free Tier & Public Pages** | `FREE` ("Starter") limits (`1` owned, `10` members, `3` joined); `/`, `/about`, `/how-it-works`, `/features`, `/pricing`, `/help`, `/policy`, `/assistance`. |

---

## 3. Practical MVP Limits (Intentional Trade-Offs)

| Area | Current State | Post-MVP Path |
| --- | --- | --- |
| **Inline Base64 Media** | `4` `8mb` routes, magic-byte verified, `<canvas>` EXIF-stripped; `S3Module` (`infrastructure/s3/`) is `@Global()`-imported with zero routes/callers. | Remove unused import or migrate to S3 presigned URLs later (`BL-POST-*` / [Known Issues](../project-management/known-issues.md)). |
| **Siklo AI Copilot (`/chat`)** | Backend works end-to-end (`PREMIUM` checked before quota, lazy Ollama dev / Gemini prod, `sessionStorage` draft handoff); UI shows `"Upcoming Premium"` for `FREE`/`PRO`. | Full launch gated on `PREMIUM` billing checkout (`BL-POST-001` / `BL-POST-004`). |
| **Automated Tests** | API unit, mocked HTTP E2E, `shared-schemas`, and CI Postgres 16 migration checks exist ([Testing Strategy](../engineering/testing-strategy.md)). | Add frontend tests (`apps/web`) and live DB/Redis integration tests later. |
| **Single-Node WebSockets & Limiter Fallback** | Single-process Socket.IO + `RateLimiterMemory` fallback when Redis is unavailable. | Add `@socket.io/redis-adapter` only if scaling horizontally (`BL-POST-005`). |

---

## 4. Intentional Manual Processes (Not Bugs)

| Process | MVP Workflow | Evidence |
| --- | --- | --- |
| **Money Transfers (`0%` cut)** | Participants transfer via GCash, Maya, bank, or cash outside Siklo; Siklo logs proofs and confirmations only. | `financial-workflow.constants.ts`, `terms.constants.ts` |
| **Forgot Password / Recovery** | `/forgot-password` directs users to email `support@siklo.ph` from their registered address. | `apps/web/src/features/auth/forgot-password/` |
| **Account Deletion** | Users email `support@siklo.ph`; support anonymizes personal fields while preserving shared ledger history. | `help.constants.ts:179-182`, `policy.constants.ts:49-55` |
| **Tier Assignment (`PRO` / `PREMIUM`)** | Self-registered users start on `FREE`; pilot upgrades are DB-level only until billing launches. | `UsersService.createUser`, `subscription-plan.constants.ts` |
| **Disputes & Defaults** | Siklo computes overdue penalties and flags late rounds; repayment enforcement stays offline with the organizer. | `help.constants.ts:154-158`, `terms.constants.ts:21-28` |

---

## 5. Deferred Next Features (Do Not Build Yet)

| Item | Current State | Tracking |
| --- | --- | --- |
| **Paid `PRO` / `PREMIUM` Checkout** | Marked `Coming Soon`; no checkout or webhook endpoints. | `BL-POST-001` |
| **Automated Password-Reset & Transactional Emails** | Manual via `support@siklo.ph`; `resend` removed. | `BL-POST-002` |
| **Exportable Cycle Reports (CSV / PDF)** | Listed as `PLANNED` on `/pricing`; unbuilt. | `BL-POST-003` |
| **Commercial AI Assistant Launch** | Gated to `PREMIUM` users; UI `"Upcoming Premium"`. | `BL-POST-004` |
| **S3 Presigned Uploads** | Unused `S3Service` only; inline base64 serves MVP. | [Known Issues](../project-management/known-issues.md) |
| **Scheduled Reminders & Overdue Auto-Emitters** | `REMINDER`, `PAYMENT_OVERDUE`, `PENALTY_APPLIED` enum values have no cron emitters. | `FR-ACT-002`, `FR-NOTIF-005` |
| **Manual Pending-Invite Cancel UI/Endpoint** | Cycle start & member removal cancel `PENDING` invites automatically; no manual cancel route/UI. | `FR-INV-006` |
| **Custodial Payments / Wallets / Escrow** | Permanently out of scope under Siklo's non-custodial `0%` fee model. | `FR-OUT-003` |
| **Multi-Node WS Adapter & Native Mobile Apps** | Single-node Socket.IO + responsive web app only. | `BL-POST-005` |
