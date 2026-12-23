# Siklo Product Backlog (MVP & Post-MVP)

| Field | Value |
| --- | --- |
| **Status** | Active Product Backlog |
| **Last Verified** | 2026-12-22 |
| **Source of Truth** | `docs/product/mvp-scope.md`, `docs/requirements/functional-requirements.md`, `docs/project-management/known-issues.md`, `apps/web/src/features/pricing/constants/pricing.constants.ts`, `apps/api/prisma/schema.prisma` |
| **Related Docs** | [Documentation Hub](../README.md), [MVP Scope](../product/mvp-scope.md), [PRD](../product/prd.md), [Functional Requirements](../requirements/functional-requirements.md), [Known Issues & Gaps](./known-issues.md), [Realignment Backlog](./backlog.md), [Testing Strategy](../engineering/testing-strategy.md), [Changelog](./changelog.md) |

Single tracking board for **what's already built (MVP)**, **what's left to clean up**, **every feature to be created (Post-MVP)**, and **what's intentionally manual, out of scope, or removed**. Technical specs stay in their canonical docs and are linked rather than duplicated.

---

## Progress Snapshot

| Bucket | Count | Notes |
| --- | --- | --- |
| **MVP — Done** | `27` | Core capabilities live (`7` include uncommitted `2026-12-19`–`2026-12-22` edits, including S3 uploads) |
| **MVP — Partial / Gated** | `2` | `FREE` live / paid tiers `Coming Soon`; AI backend live / `FREE`+`PRO` gated |
| **MVP — Open Cleanup & Polish** | `4` | Commit working tree plus `3` optional polish items (`GAP-001`–`GAP-005` closed) |
| **Post-MVP — To Be Created** | `9` | `BL-POST-001`–`BL-POST-005f` remaining (`BL-POST-005c` S3 uploads completed `2026-12-22`) |
| **Manual / Out of Scope / Removed** | `9` | `5` manual MVP processes + `4` out-of-scope / removed items |

---

## 1. MVP Backlog

Aligned directly with [MVP Scope](../product/mvp-scope.md).

### 1.1 MVP-A — Open Cleanup & Small Polish (`Now`)

| Done | ID | Priority | Item | Notes / Ref |
| --- | --- | --- | --- | --- |
| `[ ]` | `MVP-POL-01` | Now | Commit working-tree `2026-12-19` policy consent (`36` migrations), `2026-12-20` `GAP-001`–`GAP-003`, & `2026-12-22` `GAP-004`/`GAP-005`/`BL-POST-005c` S3 rollout changes | [Changelog](./changelog.md) |
| `[ ]` | `MVP-POL-02` | Optional | Add `position` picker to `JoinGroupModal` for `FREECHOOSING` code joins (currently selected post-join in `TurnActionPanel`) | `FR-INV-001` |
| `[ ]` | `MVP-POL-03` | Optional | Add pre-start `cycleDuration` input to `EditGroupModal` (backend schema already supports it) | `FR-GRP-006` |
| `[ ]` | `MVP-POL-04` | Optional | Add minor missing unit tests (`env.schema.ts`, `validateOrganizerFee`, `validateDigitalTransferProof`) | [Testing Strategy](../engineering/testing-strategy.md) |

*(`GAP-004` & `GAP-005` UI branches closed `2026-12-22`, uncommitted: Dockerfile fallback, API lint glob, end-to-end S3 uploads `BL-POST-005c`, and unused UI enum branches cleaned up; DB & shared-schema enums kept reserved for `BL-POST-005b`.)*

### 1.2 MVP-B — Completed & Gated Core Features

| Done | Capability | Ref | Status | Notes |
| --- | --- | --- | --- | --- |
| `[x]` | Sign-up with PH mobile validation (`/signup`, `POST /users`) | `FR-AUTH-001` | Done | `100kb` body, `/^09\d{9}$/`, `bcrypt` 10 rounds |
| `[x]` | Signup policy consent checkbox & DB consent timestamps | `FR-AUTH-001` | Done (uncommitted) | `acceptedPolicies: true`, migration `20261219000000_add_user_policy_consent` |
| `[x]` | Sign-in with 3-bucket rate limits (`/signin`, `POST /auth/signin`) | `FR-AUTH-002` | Done | `login` (5), `loginIp` (20), `loginEmail` (20) per `900s` |
| `[x]` | Protected route guard & `sessionVersion` enforcement | `FR-AUTH-003` | Done | REST `JwtAuthGuard`, WS handshake & `exp` timer |
| `[x]` | Sign-out & global session revocation (`POST /auth/signout`) | `FR-AUTH-004` | Done | Increments `sessionVersion`, disconnects WS, reloads `/` |
| `[x]` | Password change & forced re-login (`PATCH /users/me/password`) | `FR-AUTH-005` | Done | `8..72` chars, Axios skips `401` redirect |
| `[x]` | Profile view, edit, `400x400` avatar & email re-auth | `FR-USR-001`, `FR-USR-002` | Done | `currentPassword` + revocation on email change |
| `[x]` | Personal GCash, Maya & Bank payout accounts | `FR-USR-003` | Done | Stored in `User.paymentAccounts` JSON |
| `[x]` | Cash-first group creation wizard & digital channel gating | `FR-GRP-001`, `FR-GRP-002` | Done | Default `["CASH"]`, `cycleDuration` `1..10`, participating `3`-group cap |
| `[x]` | Participating vs manager-only organizer & one-time fee | `FR-GRP-003` | Done | `organizerFeeAmount` `0` participating, `1..1000` manager-only |
| `[x]` | Groups list & status filtering (`/group`, `GET /groups`) | `FR-GRP-004` | Done | `ACTIVE`, `PENDING`, `COMPLETED` |
| `[x]` | Group detail ledger & peer redaction (`/group/[groupId]`) | `FR-GRP-005` | Done (uncommitted) | `GAP-001` fixed: new `Activity.description` writes omit ref/reason/notes |
| `[x]` | Pre-start edit/delete & post-start rule lock | `FR-GRP-006`, `FR-GRP-007` | Done | Blocks editing completed groups & deleting with other members |
| `[x]` | Turn modes (`MANUAL`/`RANDOM`/`FREECHOOSING`), slots & removal | `FR-GRP-008`, `FR-GRP-009` | Done | Pre-start removal cancels `ACCEPTED`/`PENDING` invites & evicts WS |
| `[x]` | Cycle start, pending invite cleanup & cycle completion | `FR-GRP-010`, `FR-GRP-011` | Done | `GroupsCycleService`, `>= 3` members, `computeGroupCompletion` |
| `[x]` | Multi-group dashboard, agenda & turn showcase (`/dashboard`) | `FR-GRP-012` | Done | KPI cards, alerts, organizer action center, feed (`slice(0, 4)`) |
| `[x]` | Join via 12-char invite code (`POST /groups/memberships`) | `FR-INV-001` | Done | Atomic `User -> Group` locking, `3`-group active cap |
| `[x]` | Direct email invites: send, list, accept & decline (`/invites`) | `FR-INV-002`–`FR-INV-005` | Done | Re-inviting declined/cancelled resets to `PENDING` |
| `[x]` | Stage 1 submission, EXIF stripping, self-attest & UTC penalty math | `FR-PAY-001`–`FR-PAY-003` | Done (uncommitted) | `<canvas>` EXIF-stripped Blob -> S3 presigned upload, UTC `23:59:59.999Z` |
| `[x]` | Stage 2 verification queue, approve, reject & resubmit | `FR-PAY-004`–`FR-PAY-006` | Done (uncommitted) | CAS `updatedAt`, resubmission penalty cap, old S3 proof/rejection cleanup |
| `[x]` | Direct-to-S3 presigned uploads & server-side object validation (`POST /uploads/presign`) | `FR-PAY-008` | Done (uncommitted) | `UploadsModule` + `S3Service`, `{resources}/{userId}/{category}/{uuid}.{ext}`, 12-byte magic-byte check, uniform `100kb` JSON limit |
| `[x]` | Nearest unpaid contribution & next payout query | `FR-PAY-007` | Done | Shared `calculateContributionDue` total, `30s` polling |
| `[x]` | Stages 3 & 4 payout disbursement & receipt confirmation | `FR-OUT-001`, `FR-OUT-002` | Done (uncommitted) | `GAP-002` fixed: Stage 3 button no longer claims group complete |
| `[x]` | Activity feed, post-commit broadcasts & announcements | `FR-ACT-001`–`FR-ACT-003` | Done | `50` max fetched, `Live Sync` / `Completed Archive` |
| `[x]` | In-app notifications, real-time push & read state | `FR-NOTIF-001`–`FR-NOTIF-004` | Done | `PAYOUT` under `"PAYMENT"`, invite deep link to `/invites` |
| `[x]` | Public pages, simulator, pricing matrix, policies & help | `FR-MKT-001`–`FR-MKT-007` | Done (uncommitted) | RA 10173 Privacy Policy & Terms updated `2026-12-19` |
| `[x]` | Security headers, rate limits, CI & prod Compose | `NFR-SEC-*`, `NFR-OPS-*` | Done (uncommitted) | `GAP-003` fixed: `TRUST_PROXY` forwarded + `migrate` service |
| `[~]` | Subscription tier enforcement (`FREE` active; `PRO`/`PREMIUM` UI upcoming) | `FR-USR-004` | Partial / Gated | Limits enforced on API; checkout tracked in `BL-POST-001` |
| `[~]` | Siklo AI Assistant & draft handoff (`/chat`, `POST /chat`) | `FR-AI-001`, `FR-AI-002` | Gated | Works for `PREMIUM` (Ollama dev / Gemini prod); launch in `BL-POST-004` |

### 1.3 MVP-C — Intentional Manual Processes (Not Bugs)

| Process | Current MVP Workflow | Ref |
| --- | --- | --- |
| Off-platform money transfers (`0%` cut) | Direct GCash, Maya, bank, or cash outside Siklo; ledger records proofs only | `FR-OUT-003` |
| Forgot password / recovery | `/forgot-password` directs users to email `support@siklo.ph` | `FR-AUTH-006` |
| Account deletion / anonymization | Email `support@siklo.ph`; manual anonymization preserving ledger integrity | `FR-USR-005` |
| Pilot `PRO` / `PREMIUM` assignment | Self-signup starts on `FREE`; upgrades set manually at DB level | `FR-USR-004` |
| Late-payment disputes & defaults | Siklo computes penalties; repayment enforcement stays offline | `mvp-scope.md` §4 |

---

## 2. Post-MVP Product Backlog (Features To Be Created)

Aligned with [MVP Scope §5](../product/mvp-scope.md#5-deferred-next-features-do-not-build-yet), `pricing.constants.ts`, and [Realignment Backlog](./backlog.md) (`BL-POST-005` is split into `BL-POST-005a`–`BL-POST-005f` so each item can be tracked separately).

| Done | ID | Priority | Feature | Scope / Acceptance Summary | Status | Depends On / Ref |
| --- | --- | --- | --- | --- | --- | --- |
| `[ ]` | `BL-POST-001` | Next | Paid Subscription Checkout & Plan Upgrades | Payment gateway, checkout, webhooks, upgrade/downgrade/cancel flows for `PRO` (`₱99/mo`) & `PREMIUM` (`₱199/mo`) in `/pricing` & `/settings` | To Do | `FR-USR-004` |
| `[ ]` | `BL-POST-004` | Next | Commercial Siklo AI Assistant Launch | Remove `"Upcoming Premium"` messaging and open `/chat` to paying `PREMIUM` subscribers | Gated | `BL-POST-001`, `FR-AI-001` |
| `[ ]` | `BL-POST-003` | Next | Exportable Cycle Reports (`CSV` / `PDF`) | Cycle ledger & payment/payout export endpoints and UI for `PRO` & `PREMIUM` *(marked `PLANNED` on `/pricing`)* | To Do | `FR-MKT-008` |
| `[ ]` | `BL-POST-002` | Next | Automated Password-Reset & Transactional Emails | Email provider, reset token table/expiry/revocation, replaces manual `/forgot-password` | To Do | `FR-AUTH-006` |
| `[ ]` | `BL-POST-005a` | Next | Organizer Sent-Invites List & Cancel Pending Invite | API route + UI to view sent `PENDING` invites and manually mark `CANCELLED` | To Do | `FR-INV-006` |
| `[ ]` | `BL-POST-005b` | Later | Scheduled Payment Reminders & Overdue Auto-Emitters | Scheduler/cron emitting `REMINDER`, `PAYMENT_OVERDUE`, and `PENALTY_APPLIED` | To Do | `FR-NOTIF-005`, `FR-ACT-002`, `GAP-005` |
| `[x]` | `BL-POST-005c` | Done | S3 Presigned Uploads Migration | Wired `S3Service` + `UploadsModule` (`POST /uploads/presign`), strict S3 keys, server-side object validation, read-side signing, upload-on-submit frontend, CSP `NEXT_PUBLIC_S3_ORIGIN`, retired `8mb` base64 JSON payloads | Done (uncommitted) | `FR-PAY-008`, `GAP-004` |
| `[ ]` | `BL-POST-005d` | Later | Frontend UI Tests & Live DB/Redis Integration Tests | Add Vitest/Playwright in `apps/web`, live Postgres/Redis integration job, optional Jest `coverageThreshold` | To Do | [Testing Strategy](../engineering/testing-strategy.md) |
| `[ ]` | `BL-POST-005e` | Later | Multi-Node Socket.IO Redis Adapter | Add `@socket.io/redis-adapter` when running more than one API instance | To Do | Single-node MVP today |
| `[ ]` | `BL-POST-005f` | Later | Native Mobile App | Dedicated iOS/Android client (web app is responsive today) | To Do | Long-term |

### Ideas Scratchpad
Jot down candidate features here before assigning them to MVP or Post-MVP:
- `[ ]` *(Add new feature ideas here)*

---

## 3. Not Planned / Out of Scope / Removed

| Item | Category | Reason | Ref |
| --- | --- | --- | --- |
| Custodial wallets, escrow & in-app payments | Out of Scope | Breaks Siklo's non-custodial `0%` platform cut model | `FR-OUT-003` |
| Advance out-of-turn payout requests | Removed | Conflicts with strict sequential round locking | `FR-OUT-004` |
| Per-group member payment preferences | Removed | Dropped from Prisma schema; `User.paymentAccounts` handles routing | `ISS-018` |
| Empty `UploadsModule` stubs (`presign-upload.dto.ts`) | Removed | Replaced by validated base64 MVP + parked `S3Service` | `ISS-008` |

---

## Status Legend & How to Update

- **Tags:** `Done`, `Done (uncommitted)`, `Partial / Gated`, `Gated`, `To Do`, `Scaffolded`, `Manual`, `Out of Scope`, `Removed`
- **Checkboxes:** `[x]` done · `[~]` partial or gated · `[ ]` not started
- **Workflow:** Add new ideas to **Ideas Scratchpad** -> promote to MVP or Post-MVP -> mark `[x]` when merged, update **Progress Snapshot**, and log details in [Changelog](./changelog.md) & [Functional Requirements](../requirements/functional-requirements.md).
