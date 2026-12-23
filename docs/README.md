# Siklo — One-Page Overview

**Start here.** These 3 files are the only living docs for Siklo:
- **[README.md](./README.md)** *(this page)* — Who it's for, rough data model, locked decisions, non-goals, and daily workflow.
- **[feature-map.md](./feature-map.md)** — What works today + the 4 solid next features to build.
- **[next-feature.md](./next-feature.md)** — Short spec for the single ~1-day slice being built right now.

> Everything in [`docs/archive/`](./archive/) is historical reference only — ignore it for day-to-day work.

---

## Who It's For

Everyday **Filipino friend, family, and office Paluwagan circles** (adults 18+) — both **organizers** (participating saver or facilitator-only manager) and **members**.

- **Non-custodial shared ledger (0% platform cut):** Money always moves directly off-platform via **GCash, Maya, Philippine banks, or Cash** in **₱ PHP** (₱50–₱10,000/turn, `09XXXXXXXXX` mobile numbers). Siklo tracks schedules, proofs, verifications, and payout confirmations only.
- **Free right now:** All core ledger features run on the free tier (`1` active owned group, up to `10` members/group, up to `3` active joined groups). Paid plans stay parked until real users ask.

---

## Core Features (At a Glance)

1. **Auth, Profile & Payout Accounts** — Sign up (18+ policy consent), sign in, sign out, profile + cropped S3 avatar, password change, GCash/Maya/bank account details.
2. **Create & Join Groups** — 3-step group wizard, participating vs. facilitator-only organizer (one-time fee), 3 turn modes (`MANUAL`, `RANDOM`, `FREECHOOSING`), 12-char invite codes, direct email invites, pre-start edit/delete/removal, cycle start.
3. **4-Stage Contribution & Payout Ledger** — Submit S3 receipt proof (or organizer self-attest) → verify/reject/resubmit → disburse pooled lump sum → beneficiary confirm receipt → auto-close cycle.
4. **Dashboard & Real-Time Alerts** — Multi-group KPIs, nearest due/payout summary, Organizer Action Center, live Socket.IO activity feed, notification bell drawer, group announcements.

See [feature-map.md](./feature-map.md) for code locations and the next 4 features to build.

---

## Rough Data Model

Authoritative source of truth: [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma) (PostgreSQL 16 + Prisma 7).

| Model | Role | Key Rules / Constraints |
| --- | --- | --- |
| `User` | Account & auth | Unique `email` & `contactNumber`, `sessionVersion`, `subscriptionPlan`, policy consent, `paymentAccounts` JSON |
| `Group` | Paluwagan circle | Unique `name` & optional `inviteCode`, ₱50–₱10k contribution, 1–10 cycles, 3–50 members, XOR check on participating vs. organizer fee |
| `Membership` | Member slot | Unique `(userId, groupId)` and `(groupId, position)` |
| `Round` | Payout turn | Unique `(groupId, cycleNumber, roundNumber)`; status `PENDING → DISBURSED → RECEIVED` + disbursement proof/notes |
| `Payment` | Member contribution | Unique `(groupId, roundId, userId)`; `totalAmount = base + penalty + fee`; status `PENDING → VERIFIED \| REJECTED` |
| `Invite` | Direct email invite | Unique `(groupId, inviteeId)`; status `PENDING \| ACCEPTED \| DECLINED \| CANCELLED` |
| `Activity` | Group audit log | Append-only group feed + announcements, broadcast via Socket.IO |
| `Notification` | User bell alerts | Per-user unread alerts (`WHERE isRead = false` partial index), pushed via Socket.IO |

*Cascades:* Deleting a `Group` cascades to child rows; `User` FKs do not cascade (user deletion stays manual for now).

---

## Costly-to-Change Decisions (Locked)

- **Responsive mobile web only — no native mobile app and no offline sync.** Keeps browser `HttpOnly` cookie auth (`access_token` + `User.sessionVersion` + `Origin` CSRF guard) simple without building bearer/refresh tokens or an offline sync engine.
- **Non-custodial (0% platform cut).** Siklo never holds, escrows, or moves money.
- **Monorepo with shared Zod v4 contracts (`@siklo/shared-schemas`).** One schema/math package ([`packages/shared-schemas`](../packages/shared-schemas/src/index.ts)) shared by Next.js 16 (`apps/web`) and NestJS 11 (`apps/api`).
- **Single-node pragmatic infra.** PostgreSQL 16, private AWS S3 presigned uploads, Redis rate limiting (with in-memory fallback), and single-node Socket.IO.

---

## What We're NOT Building

- **Never:** Custodial wallets, escrow, in-app payment processing, or advance out-of-turn payouts.
- **Not Now (Parked):** Paid `PRO`/`PREMIUM` billing & checkout, commercial Siklo AI Copilot launch (`/chat` stays gated), cooperative-scale limits (>₱10k/turn or >50 members), native iOS/Android app & offline sync, multi-node Socket.IO Redis adapter, CSV/PDF reports.

---

## How We Work (Daily Loop)

1. Pick **one small slice** from [feature-map.md](./feature-map.md).
2. Spec **only that slice** in a few lines inside [next-feature.md](./next-feature.md).
3. Build it end-to-end (screen → API → saved data) in **~1 day** — if it won't fit, split it.
4. Run checks (`pnpm shared:build`, unit tests, lint), try it in the browser, merge, then update this page **only if you learned something that changes the big picture**.
