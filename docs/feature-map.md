# Siklo — Feature Map

Full picture of **what already works** and the **4 solid features to build next**. Keep this list short; move finished slices up to Part 1 when merged.

---

## Part 1: Built & Working Today

| Feature Area | What It Does | Where It Lives |
| --- | --- | --- |
| **1. Auth, Profile & Payout Accounts** | Signup (`09XXXXXXXXX` + 18+ policy consent), signin, signout (`sessionVersion` revocation across HTTP & WS), profile edit + cropped S3 avatar, password change, GCash/Maya/bank account settings. | Web: `apps/web/src/features/{auth,settings}` · API: `apps/api/src/modules/{auth,users,token,uploads}` |
| **2. Create & Join Groups** | 3-step group creation wizard (participating organizer at Slot #1 or facilitator-only with one-time fee; `DAILY`/`WEEKLY`/`BIMONTHLY`/`MONTHLY`/`QUARTERLY`; 1–10 cycles; `MANUAL`/`RANDOM`/`FREECHOOSING`), 12-char invite codes, direct email invites (accept/decline), `FREECHOOSING` slot selection, pre-start edit/delete/member removal, cycle start. | Web: `apps/web/src/features/{groups,invite}` · API: `apps/api/src/modules/{groups,invites}` |
| **3. 4-Stage Payment & Payout Ledger** | Stage 1: member submits S3 receipt proof (or organizer self-attests) + live late-penalty & organizer-fee math. Stage 2: organizer verifies or rejects (in-place resubmission). Stage 3: organizer disburses lump sum with proof. Stage 4: recipient confirms receipt and closes round/cycle. | Web: `apps/web/src/features/payments` · API: `apps/api/src/modules/{payments,uploads}` |
| **4. Dashboard & Real-Time Alerts** | `/dashboard` KPIs, nearest due/payout summary, Organizer Action Center, rotation agenda, cashflow card, Socket.IO live group activity feed, notification bell drawer, group announcements, public guide & simulator. | Web: `apps/web/src/features/{dashboard,notifications}` · API: `apps/api/src/modules/{activity,notifications,websocket}` |

---

## Part 2: Next 4 Solid Features To Build

Each feature is split into **~1-day end-to-end slices** (screen → API → DB). Only one slice is active in [next-feature.md](./next-feature.md) at a time.

### Feature 1 — Ledger & Trust Hardening *(Active Next)*
Fix the confirmed financial and data-integrity bugs found in the codebase before adding new surfaces:
- `[ ]` **Slice 1 *(active in [next-feature.md](./next-feature.md))*:** Scope S3 proof keys per group/round/payment (prevent proof replay & cross-round deletion) + fix rejected-payment penalty-clock loophole & `nearest-due` parity.
- `[ ]` **Slice 2:** Fix PHT vs. UTC deadline math (`23:59:59` PHT instead of UTC shift) + align intra-cycle round gating so Turn *k+1* waits for Turn *k* to be disbursed/received.
- `[ ]` **Slice 3:** Keep organizer payment details live for members (fix stale `Group.paymentDetails` snapshot), align facilitator-fee copy (remove "optional" contradiction), and show real error states instead of empty/not-found states on API failures.

### Feature 2 — Invite & Membership Controls *(Extends Create & Join Groups)*
Complete the pre-start onboarding and membership controls around Create & Join Groups:
- `[ ]` **Slice 1:** Organizer sent-invites list + manual cancel pending invite + case-insensitive invite codes.
- `[ ]` **Slice 2:** Pre-start member self-leave + `FREECHOOSING` slot picker during join + pre-start `cycleDuration` edit in `EditGroupModal`.

### Feature 3 — Scheduled Reminders & Overdue Alerts
Wire up the unused reminder/overdue primitives so organizers don't have to chase members manually:
- `[ ]` **Slice 1:** Lightweight scheduler emitting due-date `NotificationType.REMINDER` alerts and `PAYMENT_OVERDUE` / `PENALTY_APPLIED` activity logs.
- `[ ]` **Slice 2:** Emit in-app notifications when organizers post announcements, members join, invites are accepted/declined, or members are removed.

### Feature 4 — Self-Service Password Reset
Replace the manual `support@siklo.ph` recovery page with real self-service recovery:
- `[ ]` **Slice 1:** Password-reset token table + transactional email sender + `/forgot-password` and `/reset-password` screens (with single-use expiry and `sessionVersion` revocation on reset).

---

## Part 3: Parked / Not Building Now

Deferred per [README.md](./README.md#what-were-not-building):
- Paid `PRO`/`PREMIUM` billing checkout & plan upgrades
- Commercial Siklo AI Copilot launch (`/chat` stays gated)
- Exportable cycle reports (CSV/PDF)
- Native mobile app / offline sync
- Multi-node Socket.IO Redis adapter
- Custodial payments, wallets, or escrow *(never)*
