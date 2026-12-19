# Siklo — Product Requirements Document (PRD)

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/prisma/schema.prisma`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/modules/**`, `packages/shared-schemas/src/**`, `apps/web/src/app/**`, `apps/web/src/shared/constants/**`, `apps/web/src/features/**`, `.github/workflows/ci.yml` |
| **Related Docs** | [MVP Scope](./mvp-scope.md), [Functional Requirements](../requirements/functional-requirements.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Acceptance Criteria](../requirements/acceptance-criteria.md), [User Flows](../design/user-flow.md), [System Architecture](../architecture/architecture.md), [Database Schema Reference](../architecture/db-schema.md), [Known Issues & Gaps](../project-management/known-issues.md), [Realignment Backlog](../project-management/backlog.md) |

---

## 1. Vision & Problem Statement

### 1.1 Product Vision
**Siklo** is a transparent, non-custodial digital ledger and rotation workspace built for **Philippine Paluwagan** (community rotating savings and credit circles). Instead of replacing community trust with an escrow intermediary or charging transaction commissions, Siklo serves as an authoritative shared record where every `Member`, `Organizer`, and `Beneficiary` sees the same contribution proofs, verifications, payout disbursements, turn queue, and activity history in real time—while keeping **100% of money movement direct and outside Siklo with 0% platform cuts**.

### 1.2 Problems Solved
Grounded in the platform education and comparison disclosures (`apps/web/src/features/about/constants/about.constants.ts`, `apps/web/src/features/hero/constants/hero.constants.tsx`, `apps/web/src/features/help-support/constants/help.constants.ts`):
- **Lost or Altered Paper Notebooks:** Traditional Paluwagan ledgers tracked on paper slips or private spreadsheets risk loss, tampering, or conflicting versions across members.
- **Manual Turn & Pool Math Errors:** Computing lump-sum payout totals, recurring due dates across `BillingCycle` schedules, grace periods, and daily overdue penalties manually introduces errors and disputes.
- **Opaque Payment Statuses:** Without a shared ledger, members lack visibility into who has paid, whose receipt is pending review, why a proof was rejected, and whether the pooled payout has been sent and confirmed.
- **Unclear Turn Ordering & Role Governance:** Informal chats allow mid-cycle turn changes or undocumented rule shifts; Siklo locks turn order and core parameters once the `Organizer` starts a `Cycle`.
- **Informal Multi-Channel Friction:** Philippine circles mix cash handovers, GCash, Maya, and bank transfers; Siklo unifies channel instructions and receipt proof logs while supporting **cash-first onboarding** without forcing digital accounts upfront.

### 1.3 Non-Custodial Product Boundary
Per `NON_CUSTODIAL_BOUNDARY` (`apps/web/src/shared/constants/financial-workflow.constants.ts`) and `termsSections` (`apps/web/src/features/policy/constants/terms.constants.ts`):
- Siklo is **not** a bank, financial institution, trust, credit agency, or licensed money transmitter.
- Siklo **never holds, receives, escrows, or transfers funds** and charges **0% platform cuts** on payout pools.
- Members transfer contributions directly to the `Organizer` outside Siklo (`GCash`, `Maya`, `Bank Transfer`, or `Cash`), and the `Organizer` distributes the pooled lump sum directly to each scheduled `Beneficiary` outside Siklo.
- Resolving defaults or non-payment disputes remains offline with the group and `Organizer`; Siklo calculates overdue penalties and surfaces status transparently on the ledger.

---

## 2. Project Realignment & Anti-Feature-Creep Policy

Siklo is currently in an active **Project Realignment** phase on `master` (reflected in HEAD `9ca6a7e` and uncommitted workspace hardening, service decomposition, `@siklo/shared-schemas` consolidation, and database constraint migrations). During this phase, product and engineering follow strict anti-feature-creep guardrails:

1. **Stabilize Before Expanding:** Prioritize P0/P1/P2 security, data-integrity, schema-alignment, and test/CI gaps (`ISS-*` / `BL-*`) over net-new product verticals.
2. **Feature Freeze on Post-MVP Scope:** Paid `PRO`/`PREMIUM` billing checkout, automated password-reset email pipelines, exportable cycle reports, S3 upload migration completion (until prioritized post-stabilization), and custodial payment processing remain **frozen / out of scope** (see [MVP Scope](./mvp-scope.md)).
3. **Single Source of Truth:** All shared DTOs, enums, limits (`SUBSCRIPTION_PLAN_LIMITS`, `GROUP_RULE_LIMITS`), and date/penalty math live in `packages/shared-schemas/src/` (`@siklo/shared-schemas`), paired with `apps/api/prisma/schema.prisma`. Documentation and UI copy must never diverge from live code or trust the stale root `README.md` (`ISS-016`).
4. **Honest Maturity Labeling:** Every capability in this PRD uses explicit maturity labels distinguishing live functionality from upcoming/manual/scaffolded areas.

---

## 3. User Personas & Canonical Roles

All actor roles align directly with `apps/api/prisma/schema.prisma`, `GroupsCoreService`, `GroupsMembersService`, `PaymentsSubmissionService`, `PaymentsPayoutService`, and frontend route guards:

| Persona / Role | Identity in Data Model | Core Responsibilities & Capabilities | Key Guardrails & Constraints |
| --- | --- | --- | --- |
| **Organizer (Participating Saver)** | `User` matching `Group.organizerId` with `Group.isOrganizerParticipating = true` (default) and a `Membership` at `position = 1` | Creates `Group`, invites members via `inviteCode` or email, edits pre-start rules, removes members pre-start, starts `Cycle`, verifies/rejects member `Payment` proofs (`ORGANIZER_APPROVED`), submits own self-attested `Payment` (`ORGANIZER_SELF_ATTESTED`), records `Round` payouts (`DISBURSED`), self-confirms receipt on own turn (`RECEIVED`), posts `ANNOUNCEMENT`s. | Counts toward `maxMembers` and `maxActiveJoinedGroupsPerUser` (`3`). Cannot charge `organizerFeeAmount` (`0` enforced by `createGroupSchema` and `GroupsCoreService`). Cannot approve/reject own payment (`409`). |
| **Organizer (Non-Participating / Manager-Only)** | `User` matching `Group.organizerId` with `Group.isOrganizerParticipating = false` and **no** `Membership` row | Creates and manages the `Group` strictly as facilitator without holding a payout slot or contributing to the pool; collects a mandatory disclosed one-time `organizerFeeAmount` (`₱1`–`₱1,000`) automatically added to each non-organizer `Member`'s first `VERIFIED` `Payment`. | Blocked from joining the group as a `Member` (`403 Forbidden`), selecting slots, submitting contributions, or receiving turn payouts. Must configure `organizerFeeAmount > 0`. |
| **Member (Saver)** | `User` holding a `Membership` (`position` `1..maxMembers`) inside a `Group` | Joins via 12-char `inviteCode` or accepts direct `Invite`, picks preferred slot in `FREECHOOSING` mode pre-start, pays `Organizer` outside Siklo, submits `Payment` proof (`PENDING`), resubmits on `REJECTED`, views shared ledger/activities/notifications, configures `User.paymentAccounts`. | Limited to `3` active joined groups (`GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser`). Sees other members' `paymentAccounts` redacted (`GroupsCoreService.getGroupById`). Cannot modify group rules or verify payments. |
| **Beneficiary (Turn Recipient)** | Active `Member` where `User.id === Round.recipientId` for the active `Round` | Receives the off-platform pooled lump sum (`contributionAmount * activeMemberCount`) once all `Member` contributions for the `Round` are `VERIFIED` and `Organizer` logs `RoundStatus.DISBURSED`; confirms receipt (`RoundStatus.RECEIVED` + optional `receiptNotes`) to seal the turn and unlock the next `Round`. | Only `round.recipientId` can confirm receipt (`403 Forbidden` for others). Participating `Organizer` self-confirms transparently on their own turn (`"self-confirmed receipt"`). |
| **Guest (Visitor)** | Unauthenticated browser session | Reads landing page, Paluwagan guide, glossary, feature catalog, interactive simulator, pricing plans, FAQ, privacy policy, terms of service, and manual account recovery instructions; registers (`/signup`) or signs in (`/signin`). | Redirected to `/signin` by `useAuthGuard` on `(protected)` routes when `GET /users/me` returns `401`. |

---

## 4. Core Value Proposition & 4-Stage Non-Custodial Financial Lifecycle

Siklo's core value proposition is **structured off-platform trust with on-ledger accountability**. Every Paluwagan round follows the 4-Stage Non-Custodial Financial Lifecycle defined in `FINANCIAL_LIFECYCLE_STAGES` (`apps/web/src/shared/constants/financial-workflow.constants.ts`) and enforced by `PaymentsSubmissionService` and `PaymentsPayoutService`:

| Stage | Name | Actor | Off-Platform Action (Outside Siklo) | In-Siklo Ledger Transition | Canonical DB / Status Mapping |
| --- | --- | --- | --- | --- | --- |
| **01** | **Payment Submitted** | `Member` (or Participating `Organizer`) | Transfers turn contribution directly to `Organizer` via GCash, Maya, bank transfer, or cash. | Member submits `paymentMethod`, `referenceNumber`, and receipt proof image (`optionalProofSchema`); participating organizer records self-declared contribution. | `PaymentStatus.PENDING` (or `PaymentStatus.VERIFIED` + `PaymentVerificationSource.ORGANIZER_SELF_ATTESTED` for organizer); `ActivityType.PAYMENT` / `PAYMENT_VERIFIED`. |
| **02** | **Payment Verified** | `Organizer` | Verifies actual funds arrived in wallet, bank account, or cash on hand. | Approves proof as Verified on ledger, or rejects with `rejectionReason` (`5..300` chars) and optional `rejectionProofUrl` so member can resubmit in place. | `PaymentStatus.VERIFIED` + `PaymentVerificationSource.ORGANIZER_APPROVED`, or `PaymentStatus.REJECTED`; `ActivityType.PAYMENT_VERIFIED` / `PAYMENT_REJECTED`. |
| **03** | **Payout Recorded** | `Organizer` | Once all round contributions are verified, transfers pooled lump sum (`contributionAmount * activeMemberCount`) directly to turn `Beneficiary`. | Logs disbursement channel, reference number, and transfer proof on the active `Round` (in strict turn order). | `RoundStatus.DISBURSED` (`disbursedAt`, `disbursementReferenceNumber`, `disbursementProofUrl`); `ActivityType.PAYOUT_DISBURSED`. |
| **04** | **Payout Confirmed** | `Beneficiary` (or Self-Confirming `Organizer`) | Confirms full lump-sum payout arrived in account or cash on hand. | Confirms payout receipt (with optional `receiptNotes`) to seal the turn and open the next `Round`, or close the `Cycle` after the final turn. | `RoundStatus.RECEIVED` (`receivedAt`, `receiptNotes`); `ActivityType.PAYOUT_RECEIVED` and (on final turn) `ActivityType.CYCLE_CLOSED`. |

```mermaid
flowchart LR
    M["Member Pays Organizer Outside Siklo (GCash, Maya, Bank, Cash)"] --> S1["Stage 01: Payment Submitted (PaymentStatus.PENDING)"]
    O_SELF["Participating Organizer Pays Self Outside Circle"] --> SA["Self-Attested Verified (VERIFIED / ORGANIZER_SELF_ATTESTED)"]
    S1 --> S2_DEC{"Stage 02: Organizer Reviews Proof"}
    S2_DEC -- "Reject with Reason + Optional Proof" --> REJ["PaymentStatus.REJECTED (In-Place Resubmission Allowed)"]
    REJ --> M
    S2_DEC -- "Approve Funds Received" --> VER["PaymentStatus.VERIFIED (ORGANIZER_APPROVED)"]
    SA --> POOL_CHK{"All Members Verified for Active Round?"}
    VER --> POOL_CHK
    POOL_CHK -- "Waiting on Remaining Members" --> S1
    POOL_CHK -- "100% Verified -> Organizer Transfers Lump Sum Outside Siklo" --> S3["Stage 03: Payout Recorded (RoundStatus.DISBURSED)"]
    S3 -- "Beneficiary Verifies Funds Received" --> S4["Stage 04: Payout Confirmed (RoundStatus.RECEIVED)"]
    S4 --> NEXT_CHK{"More Rounds Remaining in Cycle?"}
    NEXT_CHK -- "Yes" --> NEXT["Next Round Opens (Notifications Sent)"]
    NEXT_CHK -- "No & All Organizer Fees Settled" --> CLOSED["Cycle Closed (CYCLE_CLOSED Activity)"]
```

---

## 5. Complete Feature Inventory (Grounded in Live Code)

Every capability uses one of five canonical maturity labels:
- **Implemented & Active**
- **Backend-Enforced / UI Coming Soon**
- **Intentional Manual Process**
- **Scaffolded / Stubbed**
- **Not Implemented / Out of Scope**

### 5.1 Authentication, Session & Recovery (`FR-AUTH-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| User Sign-Up (`/signup`, `POST /users`) | **Implemented & Active** | Validates `createUserSchema` (name, email, 11-digit PH mobile `contactNumber` `/^09\d{9}$/`, password `8..72`, omits `avatarUrl`; standard `100kb` JSON body), IP rate-limited, bcrypt (`10` rounds), sets `access_token` HttpOnly cookie (`1d`), clears query cache, redirects to `/dashboard`. | `FR-AUTH-001`, `apps/api/src/modules/users/users.controller.ts` |
| User Sign-In (`/signin`, `POST /auth/signin`) | **Implemented & Active** | Validates `signInSchema`, IP + email rate limits (`5/15m`), dummy bcrypt compare on missing email to mitigate timing leaks, resets limiters on success, sets `access_token` cookie, redirects to `/dashboard`. | `FR-AUTH-002`, `apps/api/src/modules/auth/auth.controller.ts`, `auth.service.ts` |
| Protected Route Guard & `sessionVersion` | **Implemented & Active** | `JwtAuthGuard` and Socket.IO handshake verify JWT + DB `User.sessionVersion`; frontend `(protected)/layout.tsx` uses `useAuthGuard` (`GET /users/me`), redirecting `401` to `/signin` and showing a retry card on non-401 errors. | `FR-AUTH-003`, `apps/api/src/commons/guards/jwt-auth.guard.ts`, `apps/web/src/app/(protected)/layout.tsx` |
| Sign-Out & Session Revocation (`POST /auth/signout`) | **Implemented & Active** | Same-origin check in `main.ts`; increments `User.sessionVersion`, disconnects user's active Socket.IO sockets, clears `access_token` cookie, clears TanStack Query cache, redirects to `/`. | `FR-AUTH-004`, `apps/api/src/modules/auth/auth.service.ts`, `apps/web/src/features/auth/signout/` |
| Password Change (`/settings?tab=security`, `PATCH /users/me/password`) | **Implemented & Active** | Rate-limited (`5/15m` per `userId`), verifies `currentPassword`, hashes `newPassword`, increments `sessionVersion`, disconnects sockets, clears cookie, redirects to `/signin`. | `FR-AUTH-005`, `packages/shared-schemas/src/auth/password.schema.ts`, `apps/api/src/modules/users/users.service.ts` |
| Account Recovery (`/forgot-password`) | **Intentional Manual Process** | Intentionally directs locked-out users to email `support@siklo.ph` from their registered address (`mailto:` CTA) for manual verification and access restoration. | `FR-AUTH-006`, `apps/web/src/features/auth/forgot-password/` |
| Automated Password Reset Emails | **Not Implemented / Out of Scope** | No reset token table, forgot-password API route, or email sender (`resend` dependency was pruned during realignment). Deferred to post-MVP (`BL-POST-002`). | `FR-AUTH-006`, [MVP Scope](./mvp-scope.md) |

### 5.2 User Profile, Payout Accounts & Subscription Plans (`FR-USR-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| Profile Settings & Cropped Avatar (`/settings?tab=profile`, `GET /users/me`, `PATCH /users/me/profile`) | **Implemented & Active** | Edit `name`, `email`, `contactNumber`, and `avatarUrl` via `ProfileEditSheet` + `AvatarCropModal` (`react-easy-crop`, `400x400` JPEG `0.9` crop). Copyable `User.id`. | `FR-USR-001`, `FR-USR-002`, `apps/web/src/features/settings/components/ProfileSettings.tsx`, `AvatarUploader.tsx` |
| Personal Payment & Payout Accounts (`/settings?tab=payments`, `PATCH /users/me/payment-accounts`) | **Implemented & Active** | Saves GCash/Maya (`/^09\d{9}$/`) and Bank (`7..15` digits) account details in `User.paymentAccounts` JSON (at least 1 required on save). Unlocks digital channels on group creation/edit and surfaces payout accounts to organizers. | `FR-USR-003`, `packages/shared-schemas/src/users/payment-accounts.schema.ts`, `apps/web/src/features/settings/components/PaymentSettings.tsx` |
| Subscription Tier Limits (`FREE`, `PRO`, `PREMIUM`) | **Backend-Enforced / UI Coming Soon** | `GroupsCoreService` enforces `SUBSCRIPTION_PLAN_LIMITS` (`maxActiveOwnedGroups`, `maxMembersPerGroup`) and `AiService` enforces `PREMIUM` on `POST /chat`. All new users default to `FREE`; `/pricing` and `/settings` mark `PRO` and `PREMIUM` as `Coming Soon`. | `FR-USR-004`, `packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `apps/web/src/shared/constants/subscription-plan.constants.ts` |
| Self-Serve Billing Checkout & Plan Upgrades | **Not Implemented / Out of Scope** | No checkout gateway, billing webhooks, or upgrade endpoint exists. Deferred under the post-MVP feature-freeze guardrail. | `FR-USR-004`, [MVP Scope](./mvp-scope.md) |
| Account Deletion Request | **Intentional Manual Process** | Users email `support@siklo.ph` to request deletion/anonymization; group ledger histories may be retained for other circle members (`privacySections`). No `DELETE /users/me` route exists. | `FR-USR-005`, `apps/web/src/features/policy/constants/policy.constants.ts` |

### 5.3 Group Management, Rules & Turn Scheduling (`FR-GRP-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| Cash-First Group Creation Wizard (`/group/create`, `POST /groups`) | **Implemented & Active** | 3-step wizard + live `CreateGroupPreview`. Defaults `allowedPaymentMethods` to `["CASH"]` (plus configured digital accounts). Generates 12-char uppercase hex `inviteCode`, locks `User` row `FOR UPDATE`, enforces plan & uniqueness rules. | `FR-GRP-001`, `FR-GRP-002`, `apps/api/src/modules/groups/services/groups-core.service.ts`, `apps/web/src/features/groups/ui/CreateGroupUI.tsx` |
| Participating vs. Manager-Only Organizer & Fee | **Implemented & Active** | `isOrganizerParticipating = true` assigns Slot `#1` (`organizerFeeAmount = 0`). `isOrganizerParticipating = false` excludes organizer from `Membership`/payouts and mandates a one-time `organizerFeeAmount` (`₱1`–`₱1,000`). | `FR-GRP-003`, `packages/shared-schemas/src/groups/create-group.schema.ts` |
| Groups List & Status Filtering (`/group`, `GET /groups`) | **Implemented & Active** | Computes `ACTIVE`, `PENDING`, or `COMPLETED` (`computeGroupCompletion`) and supports filtering across tabs. | `FR-GRP-004`, `apps/web/src/features/groups/ui/GroupListUI.tsx` |
| Group Ledger Workspace (`/group/[groupId]`, `GET /groups/:id`) | **Implemented & Active** | Displays `GroupHero`, `GroupCycleActionBanner`, `DigitalPayoutNoticeBanner`, `GroupTurnShowcase` (`TurnQueue` + `TurnDetailPanel`), `IncomingPaymentsVerificationSection`, `GroupStatsGrid`, `GroupRoundsStatusCard`, `UnstartedCyclePreparationGuide`, `GroupActivityLogs`, `GroupInfoCard`. Redacts non-member/non-organizer `paymentAccounts`. | `FR-GRP-005`, `FR-GRP-012`, `apps/web/src/features/groups/ui/GroupDetailsUI.tsx` |
| Group Editing & Post-Start Parameter Lock (`PATCH /groups/:id`) | **Implemented & Active** | Pre-start allows editing rules (`EditGroupModal`); post-start blocks core parameter changes (`400`) and restricts edits to `description`, `allowedPaymentMethods`, and `paymentDetails`. Note: `EditGroupModal` omits `cycleDuration`. | `FR-GRP-006`, `apps/web/src/features/groups/components/modals/EditGroupModal.tsx` |
| Pre-Start Group Deletion (`DELETE /groups/:id`) | **Implemented & Active** | Transactional deletion of unstarted groups (`409` if started or other members remain joined); DB cascades child records. | `FR-GRP-007`, `apps/api/src/modules/groups/services/groups-core.service.ts` |
| Turn Order Modes & Slot Selection (`MANUAL`, `RANDOM`, `FREECHOOSING`, `PATCH /groups/:id/members/me/slot`) | **Implemented & Active** | Supports sequential join order (`MANUAL`), Fisher-Yates shuffle at start (`RANDOM`), and pre-start self-selection (`FREECHOOSING`, `selectSlot`). | `FR-GRP-008`, `FR-GRP-010`, `apps/api/src/modules/groups/services/groups-turns.service.ts` |
| Pre-Start Member Removal (`DELETE /groups/:id/members/:memberUserId`) | **Implemented & Active** | Organizer removes member before cycle starts, marks accepted `Invite` as `CANCELLED`, logs `ROTATED`, and evicts user from Socket.IO group room. | `FR-GRP-009`, `apps/api/src/modules/groups/services/groups-members.service.ts` |
| Cycle Start, Target Dates & Completion (`POST /groups/:id/cycles`) | **Implemented & Active** | Via `GroupsCycleService`: requires `>= 3` members, clears `inviteCode`, cancels leftover `PENDING` invites, generates `cycleDuration * memberCount` `Round` rows using `BILLING_CYCLE_DAYS`, logs `CYCLE_STARTED`, notifies members. Auto-closes (`CYCLE_CLOSED`) upon final `RoundStatus.RECEIVED` + fee completion. | `FR-GRP-010`, `FR-GRP-011`, `packages/shared-schemas/src/common/group-completion.ts` |
| Multi-Group Dashboard (`/dashboard`, `GET /payments/nearest-due`) | **Implemented & Active** | Displays `DashboardOnboardingCard` (0 groups), `ActionRequiredBanner`, `OrganizerActionCenter`, KPI cards (`NextPayoutCard`, `ActiveGroupsCard`, `TotalSavingsCard`), `RotationAgendaList`, `ActiveCycleSection`, `SavingsFlowCard`, and `DashboardActivityFeed`. | `FR-GRP-012`, `FR-PAY-007`, `apps/web/src/features/dashboard/ui/DashboardUI.tsx` |

### 5.4 Invitations & Onboarding (`FR-INV-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| Join via 12-Character Invite Code (`POST /groups/memberships`) | **Implemented & Active** | Validates `joinGroupBodySchema`, enforces unstarted/capacity/`maxActiveJoinedGroupsPerUser: 3`, assigns slot (`requestedPosition` if `FREECHOOSING` else lowest free slot), redirects to `/group/[groupId]`. Note: `JoinGroupModal` does not pass `position` during join; free-choice picking happens in `TurnActionPanel` after joining. | `FR-INV-001`, `apps/web/src/features/groups/components/modals/JoinGroupModal.tsx` |
| Direct Email Invites (`/invites`, `POST /invites`, `GET /invites`, `PATCH /invites/:id/accept`, `PATCH /invites/:id/decline`) | **Implemented & Active** | Organizer invites registered users by email (`SYSTEM` notification sent); invitee lists up to `50` `PENDING` invites and atomically accepts or declines. Re-inviting a declined/cancelled user resets invite to `PENDING`. | `FR-INV-002`, `FR-INV-003`, `FR-INV-004`, `FR-INV-005`, `apps/api/src/modules/invites/invites.service.ts` |
| Organizer Sent-Invites View & Pending Invite Cancellation | **Not Implemented / Out of Scope** | `InviteStatus.CANCELLED` exists in schema (used internally on `removeMember`), and `startGroupCycle` leaves stale `PENDING` invites open (`ISS-010`, `BL-010`). | `FR-INV-006`, `apps/api/src/modules/invites/invites.controller.ts` |

### 5.5 Contributions, Proofs & Payouts (`FR-PAY-*`, `FR-OUT-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| 4-Stage Payment Submission, Verification, Rejection & Resubmission (`POST /payments`, `GET /payments`, `PATCH /payments/:id/verification`, `PATCH /payments/:id/rejection`) | **Implemented & Active** | Supports digital reference + base64 receipt proof (`E_WALLET`, `BANK_TRANSFER`) and proof-optional `CASH`, automated overdue penalty + one-time non-participating organizer fee, participating organizer self-attestation (`ORGANIZER_SELF_ATTESTED`), organizer verification queue, and in-place resubmission after `REJECTED`. | `FR-PAY-001`..`FR-PAY-006`, `apps/api/src/modules/payments/services/payments-submission.service.ts` |
| Payout Disbursement & Confirmation (`POST /payments/disbursements`, `POST /payments/receipts`) | **Implemented & Active** | Requires 100% `VERIFIED` round payments before `DISBURSED`, strict round order, and beneficiary `RECEIVED` confirmation (or organizer self-confirmation) before next turn opens or cycle closes. | `FR-OUT-001`, `FR-OUT-002`, `apps/api/src/modules/payments/services/payments-payout.service.ts` |
| Off-Platform Fund Transfers (0% Platform Cuts) | **Intentional Manual Process** | All contributions and payouts move directly via GCash, Maya, bank transfer, or cash outside Siklo. | `FR-OUT-003`, `apps/web/src/shared/constants/financial-workflow.constants.ts` |
| S3 Presigned Upload Infrastructure (`S3Module` / `S3Service`) | **Parked Post-MVP** | Empty `UploadsModule` stubs were removed; `S3Service` remains parked (`0` routes). Active receipts/avatars use `4` `8mb` JSON base64 routes with magic-byte checks and client `<canvas>` EXIF stripping. | `FR-PAY-008`, `apps/api/src/infrastructure/s3/s3.service.ts` |
| Advance Payout Request & Per-Group Member Payment Preferences | **Removed / Out of Scope** | Unused schemas and dead `Membership` payment preference columns were removed in Audit Phases 3–4. | `FR-PAY-008`, `FR-OUT-004` |
| Exportable Cycle Reports | **Not Implemented / Out of Scope** | Listed as `PLANNED` on `PRO`/`PREMIUM` tiers in `pricing.constants.ts`; no CSV/PDF export exists. | `FR-MKT-008`, `apps/web/src/features/pricing/constants/pricing.constants.ts` |

### 5.6 Activity Feed, Real-Time Notifications & AI Copilot (`FR-ACT-*`, `FR-NOTIF-*`, `FR-AI-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| Group Activity Feed & Announcements (`GET /groups/:groupId/activities`, `POST /groups/:id/announcements`) | **Implemented & Active** | Transaction-safe `Activity` records (`50` max fetched) broadcast via Socket.IO `activity.created` in `<groupId>` room (`GroupActivityLogs` merges derived join/start events). Note: `PAYMENT_OVERDUE` & `PENALTY_APPLIED` enum values have no backend emitter. | `FR-ACT-001`..`FR-ACT-003`, `apps/api/src/modules/activity/activity.service.ts` |
| In-App Notifications & Real-Time Push (`GET /notifications`, `PATCH /notifications/...`, `NotificationSheet`) | **Implemented & Active** | Fetches up to `50` notifications, pushes `notification.created` to `user_<userId>` room, syncs TanStack Query cache, supports unread/category filtering and read-status updates. Scheduled `REMINDER` notifications are **Not Implemented / Out of Scope**. | `FR-NOTIF-001`..`FR-NOTIF-005`, `apps/api/src/modules/notifications/notifications.service.ts`, `apps/web/src/features/notifications/` |
| Siklo AI Copilot (`/chat`, `POST /chat`) | **Backend-Enforced / UI Coming Soon** | Implemented end-to-end (`PREMIUM` checked before quota, `AiService` lazy-importing `qwen3:4b` Ollama in non-prod vs `gemini-2.0-flash` in prod, `maxOutputTokens: 1024`, `25s` timeout, `429`/`503` mapping, `prepareGroupCreationTool` draft card with `sessionStorage` handoff to `/group/create`). `FREE`/`PRO` accounts see an "Upcoming Premium" gate card. | `FR-AI-001`, `FR-AI-002`, `apps/api/src/modules/ai/ai.service.ts`, `apps/web/src/features/chat/ui/ChatUI.tsx` |

### 5.7 Public Marketing, Simulator, Help & Policies (`FR-MKT-*`)
| Feature | Maturity Label | Verified Implementation Summary | Code / Doc Reference |
| --- | --- | --- | --- |
| Public Routes (`/`, `/about`, `/how-it-works`, `/features`, `/pricing`, `/help`, `/policy`) & `/assistance` | **Implemented & Active** | Landing comparison, Paluwagan terms & safety standards, 12-item filterable feature showcase, client-side `PaluwaganSimulator` (`3..6` members, `₱500–₱5,000`), pricing catalog & comparison table (`FREE` Active Now; `PRO`/`PREMIUM` Coming Soon), searchable FAQ + `support@siklo.ph` contact card, Privacy Policy & Terms of Service. | `FR-MKT-001`..`FR-MKT-007`, `apps/web/src/app/**`, `apps/web/src/features/**` |

---

## 6. Business Rules & Quantitative Limits (Code-Verified)

### 6.1 Subscription Plan Limits (`SUBSCRIPTION_PLAN_LIMITS` & `SUBSCRIPTION_PLAN_CATALOG`)
Verified in `packages/shared-schemas/src/constants/subscription-plan.constants.ts` and `apps/web/src/shared/constants/subscription-plan.constants.ts`:

| Plan Enum (`SubscriptionPlan`) | Display Name | Monthly / Yearly Price (Display) | Availability Status | Max Active Owned Groups (`maxActiveOwnedGroups`) | Max Members per Group (`maxMembersPerGroup`) | Additional Gated Features |
| --- | --- | --- | --- | --- | --- | --- |
| `FREE` | Starter | `₱0` / `₱0` | **Implemented & Active** (`Active Now`) | `1` (excludes completed groups) | `10` | Core ledger, 3 turn modes, 4-stage workflow, real-time alerts |
| `PRO` | Pro | `₱99/mo` / `₱79/mo` (billed yearly) | **Backend-Enforced / UI Coming Soon** (`Coming Soon`) | `5` (excludes completed groups) | `25` | Exportable Cycle Reports marked `PLANNED` (**Not Implemented**) |
| `PREMIUM` | Premium | `₱199/mo` / `₱159/mo` (billed yearly) | **Backend-Enforced / UI Coming Soon** (`Coming Soon`) | `null` (Unlimited) | `50` | `POST /chat` AI Assistant (**Backend-Enforced**; `PLANNED` badge on pricing card); Exportable Reports (**Not Implemented**) |

### 6.2 Group & Financial Lifecycle Rules (`GROUP_RULE_LIMITS` & Zod Schemas)
Verified in `packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `create-group.schema.ts`, `update-group.schema.ts`, `join-group.schema.ts`, `payment.schema.ts`, `payout.schema.ts`, `billing-cycle.ts`, `penalty-calculator.ts`, and `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/`:

| Rule / Constraint | Verified Value / Formula | Enforcement Layer |
| --- | --- | --- |
| Minimum Members to Start Cycle (`minMembersPerGroup`) | `3` members | `createGroupBaseSchema` (`min(3)`), `GroupsCoreService.startGroupCycle` (`409` if `< 3`), DB CHECK (`maxMembers >= 3`) |
| Max Cycles per Group (`maxCyclesPerGroup`) | `10` across `GROUP_RULE_LIMITS`, `createGroupBaseSchema`, UI input, and PostgreSQL `CHECK` | Shared Zod, frontend, and DB `CHECK` (`1..10`) |
| Max Active Joined Groups per User (`maxActiveJoinedGroupsPerUser`) | `3` active non-completed memberships (applies to all plans including participating organizers on `createGroup`) | `GroupsCoreService.createGroup` & `GroupsMembersService.addMemberToGroupInTx` (`409 Conflict`) |
| Group Name | `3..50` characters, globally unique | `createGroupBaseSchema`, `updateGroupSchema`, `Group.name @unique` |
| Group Description & Payment Details | Optional, max `500` characters each | `createGroupBaseSchema`, `updateGroupSchema` |
| Contribution Amount (`contributionAmount`) | Integer `₱50` – `₱10,000` | `createGroupBaseSchema`, `updateGroupSchema`, DB CHECK (`> 0`) |
| Grace Period (`gracePeriodDays`) | Integer `0` – `7` days (default `0`) | `createGroupBaseSchema`, `updateGroupSchema`, DB CHECK (`>= 0`) |
| Daily Late Penalty Rate (`latePenaltyAmount`) | Integer `0` – `10%` per overdue day (default `0`) | `createGroupBaseSchema`, `updateGroupSchema`, DB CHECK (`>= 0`) |
| Late Penalty Calculation | `daysOverdue = ceil((now - (targetDate + gracePeriodDays*1d)) / 1d)` when past deadline; `Math.round(daysOverdue * (contributionAmount * (rate / 100)))` | `penalty-calculator.ts` (`@siklo/shared-schemas`), `PaymentsSubmissionService.submitPayment` |
| Non-Participating Organizer Fee (`organizerFeeAmount`) | `0` when `isOrganizerParticipating = true`; `1` – `1,000` PHP integer when `false`; charged once per non-organizer `Member` on first `VERIFIED` contribution | `createGroupSchema.superRefine`, `GroupsCoreService.createGroup`, `PaymentsSubmissionService.submitPayment`, DB CHECK (`>= 0`) |
| Billing Cycle Day Intervals (`BILLING_CYCLE_DAYS`) | `DAILY` = `1`, `WEEKLY` = `7`, `BIMONTHLY` = `15`, `MONTHLY` = `30`, `QUARTERLY` = `90` days | `packages/shared-schemas/src/enums/billing-cycle.ts`, `calculateRoundTargetDate` |
| Allowed Payment Methods | Subset of `["E_WALLET", "BANK_TRANSFER", "CASH"]`, non-empty, default `["CASH"]`; digital channels require matching `User.paymentAccounts` | `createGroupBaseSchema`, `has-usable-payment-account.ts`, `GroupsCoreService` (`403`) |
| Invite Code | `12`-character uppercase hex string, cleared (`null`) when `startGroupCycle` executes | `generateInviteCode.ts`, `joinGroupBodySchema`, `GroupsCoreService.startGroupCycle` |
| Rejection Reason | Trimmed string `5` – `300` characters | `rejectPaymentSchema` |
| Announcement Message | `1` – `1,000` characters (`sendAnnouncementSchema`) | `GroupsController.sendAnnouncement` |

### 6.3 Identity, Payload & Rate-Limit Rules
Verified in `packages/shared-schemas/src/`, `apps/api/src/main.ts`, `apps/api/src/modules/auth/auth.constants.ts`, and `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`:
- **Password:** `8` – `72` characters (`bcrypt` cost `10`); `changePasswordSchema` enforces `newPassword !== currentPassword` and `newPassword === confirmNewPassword`.
- **Contact Number & E-Wallets (GCash/Maya):** `11` digits starting with `09` (`/^09\d{9}$/`); Bank account numbers are `7` – `15` digits (`/^\d{7,15}$/`).
- **Session Cookie:** HttpOnly `access_token` (`24h` / `86,400,000ms`), `secure: isProduction`, `sameSite: isProduction ? 'none' : 'lax'`, bound to `User.sessionVersion`.
- **Payload Caps:** `100kb` default (including `POST /users`), `8mb` on `4` `LARGE_BODY_ROUTES` (see [api-design.md](../architecture/api-design.md)).
- **Rate Limits:** `12` Redis + `RateLimiterMemory` fallback buckets (see [security.md](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback)).

---

## 7. Remaining Product Boundaries (Post-MVP)

All stabilization items (`ISS-001`–`ISS-020`) are resolved (see [Known Issues](../project-management/known-issues.md) and [Changelog](../project-management/changelog.md)). Remaining deliberate product boundaries:
1. **`S3Module` / `S3Service` Parked:** Receipts and avatars stay inline base64 (`<canvas>` EXIF-stripped) until S3 migration is scheduled Post-MVP.
2. **Manual Sent-Invite Management & `FREECHOOSING` Join Picker:** `JoinGroupModal` assigns the first open slot, then members switch slots on `/group/[groupId]` before start; manual pending-invite cancel UI is deferred Post-MVP.
3. **Frontend & Live Service Integration Tests:** Automated component/browser E2E tests (`apps/web`) and live PostgreSQL/Redis integration tests are tracked Post-MVP in [Testing Strategy](../engineering/testing-strategy.md).

---

## 8. Success Metrics, SLAs & Product Roadmap (`[TBD — Owner Decision Required]`)

| Category | Metric / Decision Item | Current Baseline / Observed State | Owner Target |
| --- | --- | --- | --- |
| **Product KPIs** | Weekly Active Circles, Circle Completion Rate (`CYCLE_CLOSED`), Proof Verification Turnaround, Onboarding Conversion | Not instrumented with analytics/telemetry in repo | `[TBD — Owner Decision Required]` |
| **Support & Operational SLAs** | Formal Support Response SLA & Uptime SLA % | Informational UI copy in `SUPPORT_CONTACT_INFO` (`help.constants.ts:10-15`): `Monday to Saturday, 8:00 AM to 8:00 PM (PST)`, `"Typically within 2 to 4 hours during Philippine business hours"`; `/health` endpoint checks DB & Redis | `[TBD — Owner Decision Required]` |
| **Monetization Launch** | Launch dates, payment provider, and billing rollout for `PRO` (`₱99/mo`) and `PREMIUM` (`₱199/mo`) | Tiers & pricing copy live (`Coming Soon`); backend limits enforced; zero billing checkout | `[TBD — Owner Decision Required]` |
| **Media Storage Migration** | Go/no-go timeline to activate `UploadsModule` + `S3Service` and retire `8mb` base64 JSON payloads | `S3Service` implemented (`300s` presign); `UploadsController` empty (`ISS-008`) | `[TBD — Owner Decision Required]` |
| **Post-MVP Expansion** | Exportable Cycle Reports (CSV/PDF), automated password reset emails, scheduled `REMINDER` jobs, multi-instance Redis WS adapter | Marked `PLANNED` or deferred in [MVP Scope](./mvp-scope.md) | `[TBD — Owner Decision Required]` |
