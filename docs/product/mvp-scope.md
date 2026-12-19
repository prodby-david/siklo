# Siklo — MVP Scope & Realignment Boundary

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/prisma/schema.prisma`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`, `apps/api/src/modules/**`, `packages/shared-schemas/src/**`, `apps/web/src/app/**`, `apps/web/src/features/**`, `apps/web/src/shared/constants/**`, `.github/workflows/ci.yml` |
| **Related Docs** | [PRD](./prd.md), [Functional Requirements](../requirements/functional-requirements.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Testing Strategy](../engineering/testing-strategy.md), [Known Issues & Gaps](../project-management/known-issues.md), [Realignment Backlog](../project-management/backlog.md), [Changelog](../project-management/changelog.md) |

---

## 1. Realignment Purpose & Anti-Feature-Creep Guardrail

Siklo's core non-custodial Paluwagan ledger—covering group creation, cash-first onboarding, 3 turn-order modes, private invites, the 4-stage payment & payout lifecycle, real-time Socket.IO updates, and account settings—is built and running across `apps/web`, `apps/api`, and `packages/shared-schemas`. However, rapid feature growth left partial scaffolds (`uploads` + `S3Service`), schema/UI drift (`cycleDuration` `52` vs `10`, AI draft CTA without pre-fill, multi-cycle disbursement button label), security/resilience trade-offs (Redis fail-open rate limiting, missing `Content-Security-Policy`), and missing frontend/E2E CI coverage.

This document establishes the **authoritative MVP boundary** for the **Project Realignment** phase:
- **Stabilization First:** Engineering work focuses exclusively on stabilizing, securing, and verifying the existing MVP ledger before resuming new feature development.
- **Strict Feature-Freeze Guardrail:** Capabilities marked **Deferred / Out of Scope** below MUST NOT enter implementation until the MVP Exit Criteria (Section 6) are signed off.

---

## 2. Boundary Table 1 — In-Scope MVP (Stabilized & Live)

Stabilization Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure are complete; all items below are live and smoke-tested:

| Domain | Scope Item | FR / NFR Mapping | Current Status |
| --- | --- | --- | --- |
| **Auth & Sessions** | Sign-up (`POST /users`, `100kb`, no `avatarUrl`, `^09\d{9}$`), Sign-in, Sign-out (`sessionVersion` CAS), Password Change, `JwtAuthGuard` + WS `exp` disconnect | `FR-AUTH-001` .. `FR-AUTH-005`, `NFR-SEC-001` .. `NFR-SEC-003` | Live with CSP, `TRUST_PROXY`, split login buckets, and `RateLimiterMemory` fallback (see [security.md](../architecture/security.md)). |
| **User Profile & Payout Accounts** | Profile edit (re-auth `currentPassword` on email change) + 400x400 cropped avatar, GCash/Maya (`^09\d{9}$`) & Bank (`7–15` digits) accounts | `FR-USR-001` .. `FR-USR-003` | Live and aligned across client and `@siklo/shared-schemas`. |
| **Group Lifecycle & Rules** | Cash-first group creation (`maxCyclesPerGroup = 10`, participating `3`-group cap), digital gating, Participating vs. Manager-Only Organizer + one-time fee, pre-start edit/delete (only when no other members joined), 3 turn modes, pre-start member removal, `GroupsCycleService` cycle start & completion (`computeGroupCompletion`) | `FR-GRP-001` .. `FR-GRP-011`, `NFR-REL-001`, `NFR-REL-002` | Live with `User -> Group` `FOR UPDATE` locking, `7` cascading FKs, and `21` `CHECK` constraints (see [db-schema.md](../architecture/db-schema.md)). |
| **Private Onboarding & Invites** | 12-char `inviteCode` join, Direct Email Invites (`/invites` notification deep link, accept/decline, stale `PENDING` invites cancelled on cycle start) | `FR-INV-001` .. `FR-INV-005` | Live with atomic CAS updates and `3`-group active cap. |
| **4-Stage Financial Lifecycle** | Stage 1 Payment (`<canvas>` EXIF stripping, magic-byte validation), Self-Attestation, UTC `23:59:59.999Z` penalty math + resubmission cap, Stage 2 Verification/Rejection/Resubmission, Stage 3 Disbursement, Stage 4 Receipt Confirmation | `FR-PAY-001` .. `FR-PAY-007`, `FR-OUT-001`, `FR-OUT-002` | Live with peer proof redaction, `selectCurrentCollectionRound`, and shared `calculateContributionDue`. |
| **Multi-Group Dashboard & Turn Showcase** | `/dashboard` KPIs, alerts, organizer tasks, agenda, activity feed; `/group` list & filters; `/group/[groupId]` Turn Queue & Detail Panel | `FR-GRP-012`, `FR-PAY-007` | Live; `nearestGroup*` aliases & dead UI wrappers removed. |
| **Real-Time Activity & Notifications** | Single shared `SocketProvider`, `activity.created`, `notification.created`, `PAYOUT` grouped under `"PAYMENT"` filter, `SupportContactCard` | `FR-ACT-001` .. `FR-ACT-003`, `FR-NOTIF-001` .. `FR-NOTIF-004` | Live with evict-before-broadcast and reconnect-only invalidation. |
| **Starter Plan Enforcement & Public Pages** | `FREE` ("Starter") tier limits (`1` owned, `10` members, `3` joined); `/`, `/about`, `/how-it-works`, `/features`, `/pricing`, `/help`, `/policy`, `/assistance` | `FR-USR-004`, `FR-MKT-001` .. `FR-MKT-007` | Live and aligned with `Coming Soon` tier labels. |

---

## 3. Boundary Table 2 — Remaining MVP Operating Boundaries (Post-MVP Scale Items)

| Capability | Current State | Rationale / Post-MVP Path |
| --- | --- | --- |
| **Inline Base64 Proof & Avatar Storage** | Live (`4` `8mb` routes, magic-byte verified, `<canvas>` EXIF-stripped) | `S3Module`/`S3Service` kept parked Post-MVP (`UploadsModule` removed). |
| **Siklo AI Copilot (`/chat`, `POST /chat`)** | **Backend-Enforced / UI Coming Soon** (`PREMIUM`-before-quota, lazy Ollama dev / Gemini prod, `sessionStorage` draft handoff) | Full launch gated on Post-MVP `PREMIUM` billing checkout (`BL-POST-001`/`BL-POST-004`). |
| **Automated Test Coverage** | API unit, E2E, `shared-schemas`, and CI Postgres 16 migrations green (see [testing-strategy.md](../engineering/testing-strategy.md)) | Frontend component/E2E (`Vitest`/`Playwright`) and live DB/Redis integration suites deferred Post-MVP. |
| **Single-Node Socket.IO & Per-Node Fallback Limits** | Live with `RateLimiterMemory` fallback | `@socket.io/redis-adapter` deferred until horizontal multi-instance scaling (`BL-POST-005`). |

---

## 4. Boundary Table 3 — Intentional Manual Workarounds in MVP

Workflows deliberately handled outside automated software flows for MVP simplicity, legal/regulatory clarity, or operational control (NOT treated as bugs):

| Process | Maturity Label | Intentional MVP Workflow | Ground-Truth Evidence |
| --- | --- | --- | --- |
| **All Contribution & Payout Money Transfers** | **Intentional Manual Process** | Participants transfer money directly via GCash, Maya, bank transfer, or cash outside Siklo with **0% platform cuts**. Siklo records proofs, verifications, disbursements, and confirmations only. | `NON_CUSTODIAL_BOUNDARY` (`apps/web/src/shared/constants/financial-workflow.constants.ts`), `termsSections` (`terms.constants.ts`) |
| **Forgot Password / Account Recovery** | **Intentional Manual Process** | `/forgot-password` directs locked-out users to email `support@siklo.ph` from their registered email address for manual ownership verification and recovery. | `ForgotPasswordForm.tsx`, `ForgotPasswordCard.tsx` (`apps/web/src/features/auth/forgot-password/`) |
| **Account Deletion & Privacy Requests** | **Intentional Manual Process** | Users email `support@siklo.ph` from their registered address; support manually anonymizes personal fields while preserving shared group ledger integrity for other circle members. | `helpCategories` (`help.constants.ts:179-182`), `privacySections` (`policy.constants.ts:49-55`) |
| **Manual Tier Assignment (`PRO` / `PREMIUM`)** | **Intentional Manual Process** | Until paid billing launches, all self-registered users start on `FREE`; `PRO` or `PREMIUM` testing/pilot accounts can only be assigned manually at the database level. | `UsersService.createUser`, `SUBSCRIPTION_PLAN_CATALOG` (`subscription-plan.constants.ts`) |
| **Late-Payment & Default Dispute Resolution** | **Intentional Manual Process** | Siklo calculates daily late penalties and flags overdue statuses; enforcing repayment or resolving member defaults remains offline with the `Organizer` and circle. | `helpCategories` (`help.constants.ts:154-158`), `termsSections` (`terms.constants.ts:21-28`) |

---

## 5. Boundary Table 4 — Explicitly Deferred / Out of Scope (Post-MVP Feature-Freeze Guardrail)

Capabilities explicitly excluded from the MVP realignment cycle. Contributors must NOT build or re-introduce these until MVP Exit Criteria pass and explicit owner prioritization is granted:

| Deferred Item | Current Code Evidence | Why Deferred / Guardrail Rationale | Linked Tracking |
| --- | --- | --- | --- |
| **Paid `PRO` / `PREMIUM` Billing & Checkout** | `PRO` (`₱99/mo`) & `PREMIUM` (`₱199/mo`) marked `Coming Soon` in `pricing.constants.ts` and `ProfileSettings.tsx`; zero checkout endpoints. | Requires payment gateway selection, webhook reconciliation, and subscription lifecycle governance; core free `Starter` tier satisfies MVP validation. | `FR-USR-004`, `FR-MKT-005`, `BL-POST-001` |
| **Automated Password-Reset & Transactional Emails** | `/forgot-password` is manual (`support@siklo.ph`); `resend` was removed from `apps/api/package.json`. | Adds SMTP/email provider infra, token expiry/revocation storage, and deliverability ops; manual support workflow covers early MVP volume. | `FR-AUTH-006`, `BL-POST-002` |
| **S3 Presigned Upload Migration Completion** | `apps/api/src/modules/uploads/` (`0` routes), `presign-upload.dto.ts`, and `S3Service` (`ISS-008`). | Deferred until S3 bucket/CORS provisioning is approved (`[TBD — Owner Decision Required]`); base64 JSON routes already serve MVP receipts and avatars (`BL-008`). | `FR-PAY-008`, `ISS-008`, `BL-008` |
| **Exportable Cycle Reports (CSV / PDF)** | Listed as `PLANNED` on `PRO`/`PREMIUM` in `pricing.constants.ts`; zero implementation. | Nice-to-have paid tier differentiator; on-screen shared ledger & history modals cover MVP transparency. | `FR-MKT-008`, `BL-POST-003` |
| **Advance Payout Requests & Per-Group Payment Preferences** | Unused `requestAdvancePayoutSchema` and `updateMemberPaymentPreferenceSchema` in `@siklo/shared-schemas` (`ISS-018`). | Out-of-order advance payouts contradict sequential round locking (`PaymentsPayoutService.disbursePayout`); personal `User.paymentAccounts` already covers payout routing. | `FR-OUT-004`, `FR-PAY-008`, `ISS-018`, `BL-018` |
| **Scheduled Payment Reminders (`REMINDER`) & Overdue Auto-Emitters** | `NotificationType.REMINDER` and `ActivityType.PAYMENT_OVERDUE` / `PENALTY_APPLIED` defined in enums with no cron/worker emitters. | Requires background job scheduler / queue infrastructure (`BL-*` post-MVP); live dashboard `ActionRequiredBanner` already flags overdue payments when users log in. | `FR-ACT-002`, `FR-NOTIF-005` |
| **Organizer Pending-Invite Cancellation UI / Endpoint** | `InviteStatus.CANCELLED` exists in schema without `InvitesController` cancel route (`ISS-010`). | Secondary polish; cycle start cleanup protects invitees from stale invites first, with full cancel UI deferred (`ISS-010`, `BL-010`). | `FR-INV-006`, `ISS-010`, `BL-010` |
| **Custodial Payment Processing / In-App Wallets / Escrow** | Explicitly prohibited by `NON_CUSTODIAL_BOUNDARY` and `termsSections`. | Violates Siklo's 0% platform cut non-custodial positioning and triggers Philippine BSP/payment licensing obligations. | `FR-OUT-003` |
| **Multi-Instance Socket.IO Redis Adapter & Native Mobile Apps** | Single-instance Socket.IO (`WebsocketGateway`); Next.js 16 responsive web app only. | Horizontal WS pub/sub scaling and iOS/Android native clients are unnecessary for initial single-region web MVP. | `NFR-OPS-*`, `BL-POST-005` |

---

## 6. MVP Stabilization Exit Criteria (Gate to Resume New Features)

Siklo remains in **Stabilization & Realignment Mode** until all engineering gates and owner decisions below are satisfied:

### 6.1 Engineering & Quality Gates (Completed `2026-12-19`)
1. **[x] P0 Security & Integrity Closure (`ISS-001`–`ISS-005`):** Resolved in Waves 1–4 + Audit Phases 1–4.
2. **[x] P1 Functional & Validation Alignment Closure (`ISS-006`–`ISS-012`, `ISS-019`–`ISS-020`):** `cycleDuration` (`10`), `contactNumber` & e-wallet (`/^09\d{9}$/`), participating `createGroup` `3`-group cap, AI draft handoff, `UploadsModule` removed (`S3Module` parked), single `SocketProvider`, and UI/backend alignment complete.
3. **[x] CI & Verification Baseline Green (`ISS-013`, `ISS-015`):** All checks passing (`pnpm shared:build`, `shared-schemas test`, `web:lint`, `web tsc`, `api eslint`, `api test`, `api test:e2e`, `api:build`; exact counts in [Testing Strategy](../engineering/testing-strategy.md)).
4. **[x] Documentation & Repo Hygiene Synced (`ISS-016`–`ISS-018`):** All `19` `docs/` files, [README.md](../../README.md), and [AGENTS.md](../../AGENTS.md) synced on `2026-12-19`.

### 6.2 Owner Sign-Off Gates (`[TBD — Owner Decision Required]`)
- **Minimum Test Coverage & Release Thresholds:** `[TBD — Owner Decision Required]`
- **Target MVP Stabilization Completion Date:** `[TBD — Owner Decision Required]`
- **Operational Uptime, Latency & Support SLAs:** `[TBD — Owner Decision Required]`
- **Post-MVP Monetization (`PRO` / `PREMIUM` Checkout) Go/No-Go Approval:** `[TBD — Owner Decision Required]`
