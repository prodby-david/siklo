# Acceptance Criteria

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/src/modules/**`, `apps/api/src/main.ts`, `apps/api/src/commons/**`, `apps/api/src/infrastructure/**`, `apps/api/test/app.e2e-spec.ts`, `packages/shared-schemas/src/**`, `apps/web/src/features/**`, `apps/web/src/app/**`, `.github/workflows/ci.yml` |
| **Related Docs** | [Functional Requirements](./functional-requirements.md), [Non-Functional Requirements](./non-functional-requirements.md), [Testing Strategy](../engineering/testing-strategy.md), [API Design](../architecture/api-design.md), [Security](../architecture/security.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Traceability Overview

Every requirement in [Functional Requirements](./functional-requirements.md) and [Non-Functional Requirements](./non-functional-requirements.md) maps 1-to-1 to an acceptance criterion (`AC-<FR-ID>` / `AC-<NFR-ID>`). Scenarios marked **Not Implemented / Out of Scope** or `[TBD — Owner Decision Required]` document current gate behavior and explicit deferral boundaries so no unimplemented feature is assumed live.

---

## 2. Functional Acceptance Criteria (`AC-FR-*`)

### 2.1 Authentication, Session & Recovery (`AC-FR-AUTH-*`)

#### AC-FR-AUTH-001 (`FR-AUTH-001`) — User Registration
- **Happy Path:**
  - **Given** a guest on `/signup` with unused email `"juan@example.com"`, unique 11-digit PH mobile contact `"09171234567"` (`/^09\d{9}$/`), password `"secretpass"` (`8..72` chars), and matching `confirmPassword`
  - **When** `POST /users` (`100kb` JSON body, no `avatarUrl`) is submitted from `FRONTEND_URL`
  - **Then** the server returns `201` with `Set-Cookie: access_token=<jwt>; HttpOnly`, persists `User` with `subscriptionPlan = FREE`, `sessionVersion = 0`, and bcrypt-hashed password, clears client query cache, and redirects the UI to `/dashboard`.
- **Validation & Uniqueness Rejections:**
  - **Given** a 10-digit or non-`09` `contactNumber` (e.g., `12345678901`) or password `< 8` chars
  - **When** `POST /users` is called
  - **Then** `ZodValidationPipe` rejects the request with `400 Bad Request`.
  - **Given** an already-registered `email` or `contactNumber`
  - **When** `POST /users` is called
  - **Then** the server responds `409 Conflict` (`"Email is already used."` or `"Contact number is already in use."`).
  - **Given** a 6th `POST /users` request from the same IP within `3600s`
  - **When** the signup rate limiter triggers
  - **Then** the server responds `429 Too Many Requests` with `Retry-After` header.

#### AC-FR-AUTH-002 (`FR-AUTH-002`) — User Sign-In
- **Happy Path:**
  - **Given** a registered user with valid email and password
  - **When** `POST /auth/signin` is submitted from `FRONTEND_URL`
  - **Then** `login` (`ip:email`) and `loginEmail` (`email`) reset (**not** `loginIp`), `access_token` HttpOnly cookie (`maxAge: 86,400,000ms`) is issued, and UI navigates to `/dashboard`.
- **Auth & Rate-Limit Denials:**
  - **Given** an unknown email or incorrect password
  - **When** `POST /auth/signin` is called
  - **Then** the server runs dummy/real bcrypt compare, consumes `1` point across all `3` login buckets (`login`: `5`, `loginIp`: `20`, `loginEmail`: `20` per `900s`), and responds `401 Unauthorized` (`"Invalid credentials. Please check and try again."`).
  - **Given** `5` failed attempts for an `ip:email` pair (or `20` for an IP / email) within `900s`
  - **When** another `POST /auth/signin` is sent
  - **Then** `checkLoginAllowed` blocks with `429 Too Many Requests` and `Retry-After`.

#### AC-FR-AUTH-003 (`FR-AUTH-003`) — Session Guard & `sessionVersion`
- **Happy Path:**
  - **Given** a valid `access_token` cookie whose `payload.sessionVersion` equals `User.sessionVersion`
  - **When** requesting `GET /users/me` or loading `/dashboard`
  - **Then** `JwtAuthGuard` attaches `request.user` and returns `200`, rendering `DashboardClientLayout`.
- **Auth Denials & Network Degrade:**
  - **Given** a missing cookie, expired JWT, or JWT with stale `sessionVersion`
  - **When** any guarded HTTP endpoint or WebSocket handshake runs
  - **Then** HTTP returns `401 Unauthorized` (`"Invalid session"` / `"Access token missing"`), Socket.IO rejects with `"Unauthorized"`, and protected UI redirects to `/signin`.
  - **Given** `GET /users/me` fails with a non-401 error (e.g., `500` or network offline)
  - **When** `(protected)/layout.tsx` evaluates `useAuthGuard`
  - **Then** it displays the `"Unable to verify your session"` Retry card instead of redirecting to `/signin`.

#### AC-FR-AUTH-004 (`FR-AUTH-004`) — Sign-Out & Revocation
- **Happy Path:**
  - **Given** an authenticated user with active REST cookie and Socket.IO connection
  - **When** confirming sign-out (`POST /auth/signout` from `FRONTEND_URL`)
  - **Then** `User.sessionVersion` increments by `1`, all sockets in `user_<userId>` disconnect, `access_token` cookie clears, and the browser runs `queryClient.cancelQueries()` followed by `window.location.replace("/")` (`queryClient.clear()` runs only on the non-`window` fallback branch).
- **CSRF Denial:**
  - **Given** a `POST /auth/signout` request carrying `access_token` cookie without matching `Origin` header
  - **When** Express origin middleware inspects the request
  - **Then** it responds `403 { message: "Request origin is not allowed" }` without revoking the session.

#### AC-FR-AUTH-005 (`FR-AUTH-005`) — Password Change
- **Happy Path:**
  - **Given** an authenticated user submitting correct `currentPassword` and matching `newPassword !== currentPassword` (`8..72` chars) on `/settings?tab=security`
  - **When** `PATCH /users/me/password` succeeds
  - **Then** `User.password` updates, `sessionVersion` increments, sockets disconnect, `access_token` cookie clears, query cache clears, and UI redirects to `/signin`.
- **Auth, Validation & Rate-Limit Denials:**
  - **Given** wrong `currentPassword`
  - **When** `PATCH /users/me/password` runs
  - **Then** backend returns `401` and Axios interceptor does NOT force-redirect away from `/settings`, allowing inline error toast display.
  - **Given** `newPassword === currentPassword` or mismatched `confirmNewPassword`
  - **When** validated by `changePasswordSchema`
  - **Then** submission fails with `400 Bad Request`.
  - **Given** > 5 attempts in `900s` by the same `userId`
  - **When** `consumePasswordChangeAttempt` runs
  - **Then** backend responds `429 Too Many Requests`.

#### AC-FR-AUTH-006 (`FR-AUTH-006`) — Manual Password Recovery
- **Intentional Manual Flow:**
  - **Given** a user visits `/forgot-password`
  - **When** `ForgotPasswordForm` renders
  - **Then** it displays recovery instructions and `mailto:support@siklo.ph` link without calling any automated reset API endpoint.

---

### 2.2 User Profile, Payout Accounts & Plans (`AC-FR-USR-*`)

#### AC-FR-USR-001 (`FR-USR-001`) — Current Profile Retrieval
- **Happy Path:**
  - **Given** an authenticated user
  - **When** calling `GET /users/me`
  - **Then** response contains `id`, `email`, `name`, `avatarUrl`, `subscriptionPlan`, `contactNumber`, `paymentAccounts`, `createdAt`, and omits `password` and `sessionVersion`.

#### AC-FR-USR-002 (`FR-USR-002`) — Profile & Avatar Update
- **Happy Path:**
  - **Given** an authenticated user editing `name`, `email` (providing `currentPassword` if changed), `contactNumber` (`/^09\d{9}$/`), or cropping a PNG/JPG/WEBP image (`<= 5MB`) in `AvatarCropModal` (`400x400` JPEG data URL)
  - **When** `PATCH /users/me/profile` is submitted
  - **Then** user profile updates in DB (`8mb` body limit supported; email changes increment `sessionVersion`, disconnect WS, and refresh `access_token`), `["current-name"]` and `["groups"]` queries invalidate, and `ProfileEditSheet` closes.
- **Validation & Conflict Rejections:**
  - **Given** a non-JPEG/PNG/WEBP file or file `> 5MB` in `AvatarUploader`, or `avatarUrl` exceeding `2,000,000` chars on API
  - **When** validated
  - **Then** UI shows toast error / backend returns `400 Bad Request`.
  - **Given** updating `email` or `contactNumber` to one owned by another user
  - **When** `UsersRepository.updateUserProfile` runs
  - **Then** Prisma `P2002` maps to `409 Conflict`.

#### AC-FR-USR-003 (`FR-USR-003`) — Payment Account Configuration
- **Happy Path:**
  - **Given** an authenticated user on `/settings?tab=payments` entering at least one valid account number (GCash/Maya `/^09\d{9}$/`, or bank `/^\d{7,15}$/`)
  - **When** `PATCH /users/me/payment-accounts` is submitted
  - **Then** `User.paymentAccounts` JSON persists and digital channels unlock in group creation/editing.
- **Validation Rejection:**
  - **Given** all three account numbers (`gcashNumber`, `mayaNumber`, `bankAccountNumber`) are empty, an e-wallet number does not match `/^09\d{9}$/`, or a bank number does not match `/^\d{7,15}$/`
  - **When** validated by `paymentAccountDetailsSchema`
  - **Then** submission is rejected with `400 Bad Request`.

#### AC-FR-USR-004 (`FR-USR-004`) — Plan Limits & Coming Soon Tiers
- **Happy Path & Limit Blocks:**
  - **Given** a `FREE` ("Starter") user already owning `1` unstarted or active (non-completed) group
  - **When** attempting `POST /groups` for a 2nd active group
  - **Then** `GroupsCoreService.createGroup` throws `403 Forbidden` (`"Your FREE plan supports up to 1 active groups"`).
  - **Given** a `FREE` user whose prior owned group is `COMPLETED` (`computeGroupCompletion(group).isComplete === true`)
  - **When** attempting `POST /groups` for a new group
  - **Then** the completed group is excluded from `activeOwnedGroupCount` and creation succeeds.
  - **Given** a `FREE` user creating or editing a group with `maxMembers: 11` (or `PRO` with `26`)
  - **When** validated on backend
  - **Then** `GroupsCoreService` throws `403 Forbidden` (`"Your FREE plan supports up to 10 members per group"`).
  - **Given** a user views `/settings?tab=profile` or `/pricing`
  - **When** `PRO` or `PREMIUM` tiers render
  - **Then** they display `"Coming Soon"` with no live checkout or upgrade API action.

#### AC-FR-USR-005 (`FR-USR-005`) — Manual Account Deletion
- **Intentional Manual Flow:**
  - **Given** a user searches account deletion on `/help` or reads `/policy`
  - **When** viewing deletion instructions
  - **Then** instructions direct the user to email `support@siklo.ph` and no self-serve delete account API exists.

---

### 2.3 Groups, Rules, Turn Modes & Cycles (`AC-FR-GRP-*`)

#### AC-FR-GRP-001 (`FR-GRP-001`) — Group Creation & Cash-First Defaults
- **Happy Path (Cash-First Onboarding):**
  - **Given** a new `FREE` user with `User.paymentAccounts = null`
  - **When** visiting `/group/create` and submitting valid basics (`name` `3..50` chars, `contributionAmount` `50..10000`, `maxMembers` `3..10`, `cycleDuration` `1..10`, `billingCycle`, `payoutSequence`) with default `allowedPaymentMethods: ["CASH"]`
  - **Then** `POST /groups` succeeds (`201`) without requiring GCash/Maya/bank configuration, generates a 12-char uppercase hex `inviteCode`, creates `Group` (`startDate: null`), and broadcasts `activity.created`.
- **Validation & Uniqueness Rejections:**
  - **Given** `contributionAmount = 49` or `10001`, `cycleDuration = 11`, `maxMembers = 2`, `gracePeriodDays = 8`, `latePenaltyAmount = 11`, or a duplicate `Group.name`
  - **When** `POST /groups` is submitted
  - **Then** invalid bounds return `400` and duplicate `Group.name` returns `409 Conflict`.
  - **Given** a user already participating in `3` active non-completed groups submits `POST /groups` with `isOrganizerParticipating: true`
  - **Then** `GroupsCoreService.createGroup` rejects with `409 Conflict` (`"You can only be part of up to 3 active groups"`); `isOrganizerParticipating: false` (Manager Only) and completed groups remain exempt.

#### AC-FR-GRP-002 (`FR-GRP-002`) — Digital Payment Channel Gating
- **Happy Path:**
  - **Given** a user with `gcashNumber` saved in `User.paymentAccounts` (and no `bankAccountNumber`)
  - **When** opening `/group/create` or `EditGroupModal`
  - **Then** `E_WALLET` and `CASH` are selectable while `BANK_TRANSFER` is locked with an `"Open Settings"` link to `/settings?tab=payments`.
- **RBAC / Prerequisite Denial:**
  - **Given** a user with no `bankAccountNumber` sending `POST /groups` or `PATCH /groups/:id` with `allowedPaymentMethods: ["BANK_TRANSFER"]`
  - **When** `assertAllowedMethodsConfigured` runs
  - **Then** backend rejects with `403 Forbidden` (`"Configure matching digital payment account details in Settings before enabling online payment channels"`).

#### AC-FR-GRP-003 (`FR-GRP-003`) — Organizer Participation & One-Time Fee
- **Happy Path (Participating Saver):**
  - **Given** `isOrganizerParticipating: true` and `organizerFeeAmount: 0`
  - **When** `POST /groups` succeeds
  - **Then** organizer receives a `Membership` at `position = 1` and `ROTATED` activity `"Joined the group as Organizer at Slot #1"`.
- **Happy Path (Manager-Only + Fee):**
  - **Given** `isOrganizerParticipating: false` and `organizerFeeAmount: 150`
  - **When** `POST /groups` succeeds
  - **Then** no `Membership` is created for organizer, `ANNOUNCEMENT` activity logs `"Created group as Manager / Facilitator (Excluded from cycle)"`, and organizer fee applies once per member.
- **Validation & Authorization Rejections:**
  - **Given** `isOrganizerParticipating: true` with `organizerFeeAmount: 50`, OR `isOrganizerParticipating: false` with `organizerFeeAmount: 0` or `1001`
  - **When** validated by `createGroupSchema`
  - **Then** request fails with `400 Bad Request`.
  - **Given** a non-participating organizer attempts to join their own group via `inviteCode` (`POST /groups/memberships`)
  - **When** `addMemberToGroupInTx` checks `userId === group.organizerId && !group.isOrganizerParticipating`
  - **Then** backend responds `403 Forbidden`.

#### AC-FR-GRP-004 (`FR-GRP-004`) — List & Filter User Groups
- **Happy Path:**
  - **Given** a user who owns or belongs to groups in `PENDING` (`startDate = null`), `ACTIVE` (`startDate != null`, `!isComplete`), and `COMPLETED` (`isComplete === true`) states
  - **When** calling `GET /groups` or `GET /groups?status=ACTIVE` (or switching tabs in `GroupListUI`)
  - **Then** only matching groups where user is `organizerId` or a `Membership` exist are returned with computed `status` and `isCycleDone`.
- **Validation Rejection:**
  - **Given** `GET /groups?status=INVALID`
  - **When** `groupStatusQuerySchema` runs
  - **Then** backend responds `400 Bad Request`.

#### AC-FR-GRP-005 (`FR-GRP-005`) — Group Detail & Account Privacy Redaction
- **Happy Path & Privacy:**
  - **Given** a non-organizer member requests `GET /groups/:id` for a group they belong to
  - **When** `GroupsCoreService.getGroupById` maps `memberships`
  - **Then** `inviteCode` is omitted, their own `user.paymentAccounts` is returned while other members' `user.paymentAccounts` are omitted, and payment proof/ref/rejection fields plus round disbursement proof/ref/notes are stripped for peers (Organizers receive full records; new `Activity.description` writes omit ref/reason/notes — `GAP-001`, fixed `2026-12-20`, uncommitted).
- **Authorization Denial:**
  - **Given** an authenticated user who is neither `organizerId` nor a member calls `GET /groups/:id`
  - **When** `GroupsRepository.getGroupById` queries
  - **Then** backend responds `404 Group not found`.

#### AC-FR-GRP-006 (`FR-GRP-006`) — Group Editing & Post-Start Immutability
- **Happy Path:**
  - **Given** an unstarted group and its organizer calling `PATCH /groups/:id` with valid edits (`maxMembers` >= occupied members & max position, within plan limit)
  - **When** `updateGroup` commits
  - **Then** group updates, `ANNOUNCEMENT` activity records & broadcasts, and `200` returns.
- **Immutability, Capacity & RBAC Rejections:**
  - **Given** a started group (`startDate !== null`) and organizer sends `PATCH /groups/:id` modifying `contributionAmount`, `name`, `maxMembers`, `billingCycle`, `payoutSequence`, `gracePeriodDays`, or `latePenaltyAmount`
  - **When** `GroupsCoreService.updateGroup` checks `hasCoreEdits`
  - **Then** backend rejects with `400 Bad Request` (`"Group parameters cannot be modified once the cycle has started"`), while allowing updates restricted to `description`, `allowedPaymentMethods`, or `paymentDetails`.
  - **Given** a group with `4` joined members (or Slot `#5` occupied) and organizer tries `maxMembers: 3`
  - **When** `minRequiredCapacity` check runs
  - **Then** backend rejects with `409 Conflict`.
  - **Given** a non-organizer member calling `PATCH /groups/:id`
  - **Then** backend rejects with `403 Forbidden`.
  - **Given** a completed group
  - **Then** backend rejects `PATCH /groups/:id` with `409 Conflict` (`"Cannot edit a group whose cycle has already completed"`).

#### AC-FR-GRP-007 (`FR-GRP-007`) — Pre-Start Group Deletion
- **Happy Path:**
  - **Given** an unstarted group and its organizer calling `DELETE /groups/:id`
  - **When** `deleteGroup` executes
  - **Then** related `Payment`, `Round`, `Activity`, `Notification`, `Membership`, `Invite`, and `Group` records are deleted atomically.
- **State & RBAC Denials:**
  - **Given** a started group (`startDate !== null`), another member still joined, or a non-organizer caller
  - **When** `DELETE /groups/:id` is called
  - **Then** backend responds `409 Conflict` (started or other members joined) or `403 Forbidden` (non-organizer).

#### AC-FR-GRP-008 (`FR-GRP-008`) — Free-Choosing Slot Selection
- **Happy Path:**
  - **Given** an unstarted `FREECHOOSING` group with vacant Slot `#4` and a participating member currently at Slot `#2`
  - **When** calling `PATCH /groups/:id/members/me/slot` with `{ position: 4 }`
  - **Then** `Membership.position` updates to `4` under `FOR UPDATE` lock and `ROTATED` activity `"Selected Slot #4"` broadcasts.
- **Conflict, State & RBAC Rejections:**
  - **Given** Slot `#4` is already held by another member (including concurrent race hitting `P2002`), OR `payoutSequence !== 'FREECHOOSING'`, OR `group.startDate !== null`, OR `position > maxMembers`
  - **When** `selectSlot` runs
  - **Then** backend rejects with `409 Conflict`.
  - **Given** a non-participating organizer calling `PATCH /groups/:id/members/me/slot`
  - **Then** backend rejects with `403 Forbidden`.

#### AC-FR-GRP-009 (`FR-GRP-009`) — Pre-Start Member Removal
- **Happy Path:**
  - **Given** an unstarted group and organizer removing member `userB` via `DELETE /groups/:id/members/:memberUserId`
  - **When** `removeMember` commits
  - **Then** `userB`'s `Membership` is deleted, any `ACCEPTED` or `PENDING` `Invite` for `(groupId, userB)` becomes `CANCELLED`, `ROTATED` activity broadcasts, and `userB` sockets leave room `groupId`.
- **State & RBAC Rejections:**
  - **Given** a started group -> `409 Conflict`; caller is not organizer or `memberUserId === organizerUserId` -> `403 Forbidden`; target not a member -> `404 Not Found`.

#### AC-FR-GRP-010 (`FR-GRP-010`) — Cycle Start & Round Generation
- **Happy Path:**
  - **Given** an unstarted group with `>= 3` members, `cycleDuration = 2`, and `billingCycle = WEEKLY`
  - **When** organizer triggers `POST /groups/:id/cycles`
  - **Then** `startDate` is set, `inviteCode` is cleared to `null`, `RANDOM` shuffles positions `1..N` (while `MANUAL`/`FREECHOOSING` compact positions `1..N` preserving ascending order), `2 * N` `Round` rows are created with `targetDate = startDate + step * 7 days`, `CYCLE_STARTED` activity broadcasts, and `ANNOUNCEMENT` notifications push to all members.
- **Minimum Member, State & RBAC Denials:**
  - **Given** `< 3` members (`memberships.length < 3`) or `startDate !== null`
  - **When** `POST /groups/:id/cycles` is called
  - **Then** backend throws `409 Conflict`.
  - **Given** a non-organizer member calling `POST /groups/:id/cycles`
  - **Then** backend throws `403 Forbidden`.

#### AC-FR-GRP-011 (`FR-GRP-011`) — Cycle Completion
- **Happy Path:**
  - **Given** a started group where all `cycleDuration * memberCount` rounds are `RoundStatus.RECEIVED`, all `cycleDuration * memberCount * memberCount` payments are `VERIFIED`, and all non-organizer members paid `organizerFeeAmount` (if `> 0`)
  - **When** the final beneficiary confirms payout receipt
  - **Then** `computeGroupCompletion` returns `isComplete: true`, `CYCLE_CLOSED` activity broadcasts, completion notifications push, and the group no longer counts toward `maxActiveOwnedGroups` or `maxActiveJoinedGroupsPerUser`.

#### AC-FR-GRP-012 (`FR-GRP-012`) — Dashboard & Group Showcase UI
- **Happy Path:**
  - **Given** an authenticated user with active groups
  - **When** loading `/dashboard` or `/group/[groupId]`
  - **Then** KPIs, `ActionRequiredBanner`, `OrganizerActionCenter`, `GroupTurnShowcase`, and `DigitalPayoutNoticeBanner` (if digital-only circle and member lacks matching saved account) render accurately; `0`-group users see `DashboardOnboardingCard`.

---

### 2.4 Invitations & Onboarding (`AC-FR-INV-*`)

#### AC-FR-INV-001 (`FR-INV-001`) — Join via Invite Code
- **Happy Path:**
  - **Given** a valid 12-char `inviteCode` for an unstarted group with open capacity and a user belonging to `< 3` active groups
  - **When** calling `POST /groups/memberships` (with optional `position` for `FREECHOOSING` or omitted)
  - **Then** `Membership` is created at requested vacant slot (for `FREECHOOSING`) or lowest free slot `1..maxMembers`, `ROTATED` activity broadcasts, and UI redirects to `/group/[groupId]`.
- **Limit, Concurrency & Rejection Paths:**
  - **Given** user is already in `3` active (non-completed) groups
  - **When** joining a 4th active group
  - **Then** `addMemberToGroupInTx` throws `409 Conflict` (`"You can only be part of up to 3 active groups"`).
  - **Given** two users simultaneously claim the last slot or same `FREECHOOSING` position
  - **When** serialized by `lockGroupForUpdate` (`FOR UPDATE`)
  - **Then** the first succeeds and the second receives `409 Conflict` (`"Group is already full"` or `"This slot has already been chosen by another member"`).
  - **Given** invalid/started code -> `404 Not Found` (`inviteCode` cleared to `null` on start) or `409 Conflict`.

#### AC-FR-INV-002 (`FR-INV-002`) — Create Direct Email Invite
- **Happy Path:**
  - **Given** organizer invites a registered non-member email for an unstarted, non-full group
  - **When** `POST /invites` runs
  - **Then** `Invite` is created (or reactivated from `DECLINED`/`CANCELLED` to `PENDING`) and a `SYSTEM` notification pushes to the invitee.
- **Validation & Conflict Rejections:**
  - **Given** organizer enters own email -> `400 Bad Request`; unregistered email or non-owned group -> `404 Not Found`; already `PENDING`/`ACCEPTED`, already member, full group, or started group -> `409 Conflict`.

#### AC-FR-INV-003 (`FR-INV-003`) — List Pending Invites
- **Happy Path:**
  - **Given** an authenticated user with pending invitations
  - **When** opening `/invites` (`GET /invites`)
  - **Then** up to `50` `PENDING` invites for `inviteeId = currentUser` render newest-first; `DECLINED`/`ACCEPTED`/`CANCELLED` invites are excluded.

#### AC-FR-INV-004 (`FR-INV-004`) — Accept Direct Invite
- **Happy Path:**
  - **Given** a `PENDING` invite addressed to current user for an open unstarted group
  - **When** calling `PATCH /invites/:id/accept`
  - **Then** invite transitions atomically to `ACCEPTED`, user joins via `addMemberToGroupInTx` (respecting 3-group cap and slot availability), and `ROTATED` activity broadcasts.
- **Concurrency & Auth Denials:**
  - **Given** another user calls `PATCH /invites/:id/accept` -> `404 Not Found`; concurrent second accept call -> `409 Conflict` (`"Invitation is no longer pending"`).

#### AC-FR-INV-005 (`FR-INV-005`) — Decline Direct Invite
- **Happy Path & Rejection:**
  - **Given** a `PENDING` invite for current user
  - **When** calling `PATCH /invites/:id/decline`
  - **Then** `Invite.status` updates to `DECLINED` (`200`); wrong invitee gets `404` and non-pending gets `409`.

#### AC-FR-INV-006 (`FR-INV-006`) — Cancel Pending Invite
- **Out-of-Scope Boundary:**
  - **Given** an organizer wanting to revoke a `PENDING` invite
  - **When** inspecting `InvitesController` and `OrganizerInviteSection`
  - **Then** no manual cancel endpoint/button exists; `InviteStatus.CANCELLED` occurs only automatically when removing an accepted member (`FR-GRP-009`).

---

### 2.5 Contributions, Penalties & Verification (`AC-FR-PAY-*`)

#### AC-FR-PAY-001 (`FR-PAY-001`) — Member Contribution Submission
- **Happy Path (Digital & Cash):**
  - **Given** an active started group, open current collection `Round` (`PENDING`), and a non-organizer member
  - **When** submitting `POST /payments` with `E_WALLET`, `referenceNumber: "GC123456"`, and valid JPEG/PNG/WebP base64 `proofUrl` (`<= 7,000,000` chars)
  - **Then** `Payment` persists with `status = PENDING`, `verificationSource = null`, `PAYMENT` activity broadcasts, and organizer receives `PAYMENT` notification.
  - **When** submitting `POST /payments` with `CASH` (when `CASH` is in `allowedPaymentMethods`) and omitted `referenceNumber`/`proofUrl`
  - **Then** submission succeeds without requiring digital receipt proof.
- **Validation, State & RBAC Rejections:**
  - **Given** `E_WALLET` or `BANK_TRANSFER` with `referenceNumber.length < 3` or empty `proofUrl`, OR unknown extra fields (`.strict()`)
  - **When** validated by `submitPaymentSchema`
  - **Then** backend rejects with `400 Bad Request`.
  - **Given** disallowed `paymentMethod` -> `400`; non-member -> `403`; wrong/future round or duplicate `PENDING`/`VERIFIED` payment -> `409 Conflict`.

#### AC-FR-PAY-002 (`FR-PAY-002`) — Participating Organizer Self-Attestation
- **Happy Path:**
  - **Given** a participating organizer (`userId === group.organizerId` with `Membership`) submitting `POST /payments` for the current open round
  - **When** `PaymentsSubmissionService.submitPayment` commits
  - **Then** `Payment` saves immediately with `status = VERIFIED`, `verificationSource = ORGANIZER_SELF_ATTESTED`, `verifiedAt = now`, `organizerFeeAmount = 0`, `PAYMENT_VERIFIED` activity broadcasts (`"declared their organizer contribution"`), and no self-notification is sent.
- **Guard Denial:**
  - **Given** an organizer calls `PATCH /payments/:id/verification` or `PATCH /payments/:id/rejection` on their own payment record
  - **When** `getPendingPaymentForOrganizer` checks `payment.userId === organizerUserId`
  - **Then** backend responds `409 Conflict` (`"Organizer contributions must use the self-attested submission flow"`).

#### AC-FR-PAY-003 (`FR-PAY-003`) — Late Penalty & Organizer Fee Math
- **Happy Path (Overdue Penalty + First-Time Organizer Fee):**
  - **Given** `contributionAmount = 1000`, `gracePeriodDays = 2`, `latePenaltyAmount = 5` (5%/day), non-participating `organizerFeeAmount = 100`, `targetDate` = 5 days ago, and no prior verified organizer-fee payment by member
  - **When** member submits `POST /payments`
  - **Then** `effectiveDeadline` is `targetDate + 2 days`, `daysOverdue = 3`, `penaltyAmount = round(3 * (1000 * 0.05)) = 150`, `organizerFeeAmount = 100`, and `totalAmount = 1250` (verified by DB CHECK `"Payment_totalAmount_check"`).
  - **When** the same member pays Turn #2 after Turn #1 was `VERIFIED` with `organizerFeeAmount = 100`
  - **Then** `findPriorVerifiedOrganizerFeePayment` returns that record and Turn #2 sets `organizerFeeAmount = 0`.

#### AC-FR-PAY-004 (`FR-PAY-004`) — Organizer Verification Queue
- **Happy Path & RBAC Denial:**
  - **Given** an organizer calling `GET /payments` or `GET /payments?groupId=<ownedId>`
  - **Then** up to `100` `PENDING` payments ordered `createdAt ASC` return (`200`).
  - **Given** a non-organizer member calling `GET /payments?groupId=<id>`
  - **Then** backend rejects with `403 Forbidden`.

#### AC-FR-PAY-005 (`FR-PAY-005`) — Organizer Payment Verification
- **Happy Path & Concurrency:**
  - **Given** a `PENDING` non-organizer payment in organizer's group
  - **When** organizer calls `PATCH /payments/:paymentId/verification`
  - **Then** atomic `updateMany` sets `status = VERIFIED`, `verificationSource = ORGANIZER_APPROVED`, `verifiedAt = now`, broadcasts `PAYMENT_VERIFIED` activity, and sends `PAYMENT` notification to the member.
  - **Given** two concurrent verify requests or a verify call on an already verified/rejected payment
  - **Then** the second call returns `409 Conflict`.
  - **Given** a non-organizer calls `PATCH /payments/:paymentId/verification`
  - **Then** backend returns `403 Forbidden`.

#### AC-FR-PAY-006 (`FR-PAY-006`) — Rejection & Resubmission
- **Happy Path:**
  - **Given** a `PENDING` non-organizer payment
  - **When** organizer submits `PATCH /payments/:paymentId/rejection` with `rejectionReason` (`5..300` chars) and optional `rejectionProofUrl`
  - **Then** status transitions to `REJECTED`, `PAYMENT_REJECTED` activity broadcasts, and member receives `PAYMENT` notification.
  - **When** that member opens the group and submits `Re-submit Contribution` (`POST /payments`) with corrected proof
  - **Then** the existing `(groupId, roundId, userId)` `Payment` row updates in place to `PENDING`, clearing `rejectionReason = null` and `rejectionProofUrl = null`, and notifies the organizer again.
- **Validation Denial:**
  - **Given** `rejectionReason` `< 5` chars or `> 300` chars
  - **Then** backend returns `400 Bad Request`.

#### AC-FR-PAY-007 (`FR-PAY-007`) — Nearest Unpaid & Payout Summary
- **Happy Path:**
  - **Given** an authenticated member in active non-completed groups
  - **When** calling `GET /payments/nearest-due`
  - **Then** response returns earliest unverified round's `dueDate` & `totalAmount` (`nextContributionAmount`: base + accrued penalty + one-time organizer fee), `activeGroupsCount`, and earliest unreceived beneficiary `nextPayoutDate` & `nextPayoutAmount` (or `0`/`""`/`null` when none).

#### AC-FR-PAY-008 (`FR-PAY-008`) — Presigned S3 Uploads & S3 Object Validation
- **Happy Path & Security Boundaries:**
  - **Given** an authenticated user with valid resource permission calling `POST /uploads/presign`
  - **When** uploading an EXIF-stripped JPEG/PNG/WebP `Blob` to the returned `300s` presigned `PUT` URL and submitting the `{resources}/{userId}/{category}/{uuid}.{ext}` key to the target mutation
  - **Then** `UploadsService.validateUploadedImage` verifies prefix ownership, S3 `HeadObject` size/MIME, and 12-byte magic bytes before saving (auto-deleting invalid S3 objects and rejecting with `400`/`403`); read routes return `300s` signed download URLs after peer redaction.

---

### 2.6 Payout Disbursement & Confirmation (`AC-FR-OUT-*`)

#### AC-FR-OUT-001 (`FR-OUT-001`) — Organizer Payout Disbursement
- **Happy Path:**
  - **Given** the earliest `PENDING` round (`currentRound.id === round.id`) where ALL group members have `PaymentStatus.VERIFIED` payments
  - **When** organizer submits `POST /payments/disbursements` using an allowed channel (with `referenceNumber >= 3` chars + `proofUrl` for digital, or optional for `CASH`)
  - **Then** atomic `updateMany` transitions `Round.status` from `PENDING` to `DISBURSED`, sets `disbursedAt`, `disbursementReferenceNumber`, `disbursementProofUrl`, broadcasts `PAYOUT_DISBURSED` activity (`poolTotal = contributionAmount * activeMemberCount`), and notifies the beneficiary (unless organizer is the beneficiary).
- **Precondition, Order, Concurrency & RBAC Denials:**
  - **Given** even 1 member has `UNPAID`, `PENDING`, or `REJECTED` status -> `400 Bad Request` (`"All <N> members must complete their contributions before releasing payout"`).
  - **Given** round is not the earliest `PENDING` round -> `409` (`"Payouts must be disbursed in round order"`).
  - **Given** round already `DISBURSED`/`RECEIVED` or concurrent second disburse -> `409 Conflict`.
  - **Given** non-organizer caller -> `403 Forbidden`; disallowed channel -> `400 Bad Request`.

#### AC-FR-OUT-002 (`FR-OUT-002`) — Beneficiary Receipt Confirmation
- **Happy Path (Member Beneficiary):**
  - **Given** a `DISBURSED` round assigned to member `recipientId`
  - **When** `recipientId` submits `POST /payments/receipts` with optional `notes` (`<= 200` chars)
  - **Then** atomic `updateMany` transitions `Round.status` from `DISBURSED` to `RECEIVED`, sets `receivedAt` & `receiptNotes`, broadcasts `PAYOUT_RECEIVED`, notifies organizer, and notifies group members of the next open turn (or emits `CYCLE_CLOSED` + completion notifications if final turn).
- **Happy Path (Organizer Self-Confirmation):**
  - **Given** a `DISBURSED` round where `round.recipientId === group.organizerId`
  - **When** the participating organizer submits `POST /payments/receipts`
  - **Then** round becomes `RECEIVED`, `PAYOUT_RECEIVED` activity logs `"Organizer <Name> self-confirmed receipt of ₱<poolTotal> payout..."`, and no self-notification is emitted.
- **State, Concurrency & RBAC Denials:**
  - **Given** another member or non-recipient organizer calls `POST /payments/receipts` -> `403 Forbidden`.
  - **Given** round is still `PENDING` or already `RECEIVED` (or concurrent second call) -> `409 Conflict`.

#### AC-FR-OUT-003 (`FR-OUT-003`) — Non-Custodial 0% Platform Cut
- **Intentional Manual Process:**
  - **Given** any group cycle across Stages 1–4
  - **When** reviewing payment/payout records and UI copy (`financial-workflow.constants.ts`)
  - **Then** zero platform cuts are deducted from `poolTotal` (`contributionAmount * activeMemberCount`) and no automated money transfer/escrow occurs within Siklo.

#### AC-FR-OUT-004 (`FR-OUT-004`) — Advance Payout Request
- **Out-of-Scope Boundary:**
  - **Given** no advance-payout schema, endpoint, or UI exists in the repo
  - **When** inspecting `payout.schema.ts`, `PaymentsController`, and `GroupTurnShowcase`
  - **Then** payouts remain strictly sequential (`AC-FR-OUT-001`).

---

### 2.7 Activity Feed & Announcements (`AC-FR-ACT-*`)

#### AC-FR-ACT-001 (`FR-ACT-001`) — Activity Feed Retrieval
- **Happy Path & RBAC Denial:**
  - **Given** a group organizer or member calling `GET /groups/:groupId/activities`
  - **Then** up to `50` newest `Activity` entries return (`200`).
  - **Given** a non-member calling `GET /groups/:groupId/activities`
  - **Then** backend rejects with `403 Forbidden`.

#### AC-FR-ACT-002 (`FR-ACT-002`) — Real-Time Activity Broadcast
- **Happy Path & Rollback Safety:**
  - **Given** a user connected to Socket.IO room `<groupId>` (`join-group`)
  - **When** a transactional group/payment/payout mutation commits
  - **Then** `activity.created` fires post-commit to `<groupId>` and UI invalidates `group-activities`, `groups`, `pending-payments`, and `nearest-due`.
  - **When** a transaction throws and rolls back before commit
  - **Then** `broadcastActivity` is never invoked.

#### AC-FR-ACT-003 (`FR-ACT-003`) — Organizer Announcements
- **Happy Path, State & RBAC Denials:**
  - **Given** an organizer of an active/pending (non-completed) group
  - **When** calling `POST /groups/:id/announcements` with `message` (`1..1000` chars)
  - **Then** `ANNOUNCEMENT` activity persists and broadcasts via `activity.created` without creating `Notification` rows.
  - **Given** completed group -> `409 Conflict`; non-organizer -> `403 Forbidden`; empty or `> 1000` char message -> `400 Bad Request`.

---

### 2.8 Notifications (`AC-FR-NOTIF-*`)

#### AC-FR-NOTIF-001 (`FR-NOTIF-001`) — Fetch Notifications
- **Happy Path:**
  - **Given** an authenticated user with notifications
  - **When** calling `GET /notifications` or opening `NotificationSheet`
  - **Then** up to `50` newest notifications for `userId` return, unread badge counts unread items, and filters (`ALL`, `UNREAD`, `PAYMENT`, `ANNOUNCEMENT`) work client-side.

#### AC-FR-NOTIF-002 (`FR-NOTIF-002`) — Real-Time Notification Sync
- **Happy Path:**
  - **Given** user B has an authenticated Socket.IO connection in `user_<userB>`
  - **When** user A triggers an invite, payment proof submission, verification/rejection, disbursement, or cycle milestone targeting user B
  - **Then** `notification.created` arrives at `user_<userB>` and `useNotificationSocket` prepends it to `["notifications"]` and refreshes related queries.

#### AC-FR-NOTIF-003 (`FR-NOTIF-003`) — Mark Single Notification Read
- **Happy Path & Scoped Denial:**
  - **Given** notification `notifId` belonging to `userId`
  - **When** calling `PATCH /notifications/:notifId/read-status`
  - **Then** `isRead` updates to `true` (`200`).
  - **Given** `notifId` missing or owned by another user -> `404 Not Found`; invalid UUID -> `400 Bad Request`.

#### AC-FR-NOTIF-004 (`FR-NOTIF-004`) — Mark All Notifications Read
- **Happy Path:**
  - **Given** an authenticated user with `N` unread notifications
  - **When** calling `PATCH /notifications/read-status`
  - **Then** all unread rows for `userId` become `isRead = true` (`count = N`) without modifying other users' notifications.

#### AC-FR-NOTIF-005 (`FR-NOTIF-005`) — Scheduled Reminder Notifications
- **Out-of-Scope Boundary:**
  - **Given** `NotificationType.REMINDER` reserved in Prisma schema and `shared-schemas` (UI branches removed)
  - **When** checking backend modules
  - **Then** no cron or scheduler emits `REMINDER` notifications yet.

---

### 2.9 Siklo AI Copilot (`AC-FR-AI-*`)

#### AC-FR-AI-001 (`FR-AI-001`) — Premium AI Chat Gate & Rate Limit
- **Happy Path (`PREMIUM`):**
  - **Given** a user with `User.subscriptionPlan === SubscriptionPlan.PREMIUM` sending a valid `chatRequestSchema` payload (`1..30` messages, text `1..2000` chars)
  - **When** `POST /chat` executes
  - **Then** `AiService.handleMessage` invokes `gemini-2.0-flash` (`NODE_ENV=production`) or Ollama `qwen3:4b` (non-production) and returns `{ reply, toolResults }`.
- **Plan Gate, Validation & Rate-Limit Denials:**
  - **Given** a `FREE` or `PRO` user visiting `/chat` or calling `POST /chat`
  - **When** evaluated
  - **Then** `ChatUI` shows the `"Upcoming Premium"` gate card and `POST /chat` returns `403 Forbidden` (`"AI assistant is available for Premium plan users only."`).
  - **Given** `messages` empty, `> 30` items, text `> 2000` chars, or extra fields -> `400 Bad Request`.
  - **Given** > `20` `POST /chat` requests in `900s` by one user -> `429 Too Many Requests`.

#### AC-FR-AI-002 (`FR-AI-002`) — Non-Mutating Group Draft Tool
- **Happy Path:**
  - **Given** a `PREMIUM` user asking Siklo Copilot to draft a group
  - **When** `AiService` executes `prepareGroupCreation`
  - **Then** parameters are validated via `createGroupSchema`, zero DB rows are created, `toolResults` contains `{ action: 'CREATE_GROUP', requiresConfirmation: true, payload }`, and `ChatUI` displays the draft card linking to `/group/create`.

---

### 2.10 Public Pages, Simulator, Help & Reports (`AC-FR-MKT-*`)

#### AC-FR-MKT-001 (`FR-MKT-001`) — Landing Page
- **Given** an unauthenticated visitor opens `/`
- **When** the page renders
- **Then** `HeroSection`, `RotationSystemSection`, `PaluwaganComparisonSection`, `PaluwaganFinalCtaSection`, `Navbar`, and `Footer` render with zero auth calls.

#### AC-FR-MKT-002 (`FR-MKT-002`) — About & Glossary
- **Given** a visitor opens `/about`
- **When** scrolling `#overview`, `#core-pillars`, `#terms-guide`, `#transparency`, `#safety-standards`
- **Then** all Paluwagan terms and 0%-cut non-custodial disclosures render.

#### AC-FR-MKT-003 (`FR-MKT-003`) — Features Filter
- **Given** a visitor opens `/features`
- **When** selecting a category filter (`rotation`, `transparency`, `collaboration`, `customization`)
- **Then** matching feature cards display cleanly.

#### AC-FR-MKT-004 (`FR-MKT-004`) — How It Works & Simulator
- **Given** a visitor on `/how-it-works#cycle-calculator`
- **When** configuring `₱1,000`, `4` members, `draw-lots` or `seniority`, starting simulation, and stepping through `4` rounds
- **Then** net balances sum properly without making backend HTTP requests.

#### AC-FR-MKT-005 (`FR-MKT-005`) — Pricing Page
- **Given** a visitor on `/pricing`
- **When** toggling Monthly/Yearly pricing
- **Then** `Starter` (`₱0`, `Active Now`) links to `/signup`, while `Pro` (`₱99`/`₱79`) and `Premium` (`₱199`/`₱159`) display `Coming Soon` with no billing checkout.

#### AC-FR-MKT-006 (`FR-MKT-006`) — Legal Policy Tabs
- **Given** a visitor navigates to `/policy?tab=terms` (or default `/policy`)
- **When** page renders
- **Then** Terms of Service (or Privacy Policy by default) displays with non-custodial disclaimers and `support@siklo.ph` deletion contact.

#### AC-FR-MKT-007 (`FR-MKT-007`) — Public & Authenticated Support
- **Given** a guest on `/help` or authenticated user on `/assistance`
- **When** searching FAQ topics or switching to Contact Channels
- **Then** matching FAQs filter live and `support@siklo.ph` (`Mon–Sat, 8:00 AM–8:00 PM PST`) displays.

#### AC-FR-MKT-008 (`FR-MKT-008`) — Exportable Cycle Reports
- **Out-of-Scope Boundary:**
  - **Given** `/pricing` comparison table lists `Exportable Cycle Reports` as `PLANNED` (`Pro`/`Premium`)
  - **When** inspecting workspace UI and API routes
  - **Then** no CSV/PDF export feature is implemented.

---

## 3. Non-Functional Acceptance Criteria (`AC-NFR-*`)

### 3.1 Security (`AC-NFR-SEC-*`)
- **AC-NFR-SEC-001 (`NFR-SEC-001`):** *Given* any HTTP response from `apps/api` or `apps/web`, *When* inspecting headers, *Then* `x-powered-by` is absent and `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` are present (plus `Strict-Transport-Security` when `NODE_ENV=production`).
- **AC-NFR-SEC-002 (`NFR-SEC-002`):** *Given* an unsafe HTTP request (`POST`/`PATCH`/`DELETE`) with `Origin: https://evil.example` OR with `access_token` cookie and missing `Origin`, *When* processed by `configureApp` in `main.ts`, *Then* it returns `403` with the standardized error envelope (`statusCode`, `code`, `message`, `path`, `timestamp`, `requestId`); Socket.IO `allowRequest` rejects mismatched origins and requires `Origin` in production.
- **AC-NFR-SEC-003 (`NFR-SEC-003`):** *Given* a valid JWT whose user subsequently signs out, changes email, or changes password, *When* reusing the old `access_token` on HTTP or WebSocket, *Then* `sessionVersion` mismatch rejects with `401` / `"Unauthorized"`, and expired WS tokens auto-disconnect via `expiryTimer`.
- **AC-NFR-SEC-004 (`NFR-SEC-004`):** *Given* an unauthorized role/user calling organizer/beneficiary/member-scoped routes or `join-group` WS event, *When* checked, *Then* access is denied (`403`/`404` or WS ignore) and peers never receive `inviteCode`, other members' `paymentAccounts`, receipts, or disbursement proofs.
- **AC-NFR-SEC-005 (`NFR-SEC-005`):** *Given* unknown JSON keys on strict DTOs, malformed UUIDs, spoofed/SVG/HTML data URLs, or invalid `x-request-id` values, *When* processed, *Then* DTOs/UUIDs fail with `400`, bad data URLs fail magic-byte validation, receipts strip EXIF via `<canvas>`, and invalid `x-request-id` is replaced with a fresh UUID.
- **AC-NFR-SEC-006 (`NFR-SEC-006`):** *Given* exceeded quotas across any of the `13` buckets in [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback), *When* another request arrives (whether Redis is online or using `RateLimiterMemory` fallback), *Then* backend responds `429` with `Retry-After` header and `retryAfterSeconds`.

### 3.2 Reliability (`AC-NFR-REL-*`)
- **AC-NFR-REL-001 (`NFR-REL-001`):** *Given* concurrent requests to join last group slot, claim same `FREECHOOSING` slot, double-verify a payment, double-disburse, or double-confirm a round, *When* executed concurrently against PostgreSQL, *Then* `FOR UPDATE` row locks + `updateMany` CAS ensure exactly one succeeds and conflicting calls return `409 Conflict`.
- **AC-NFR-REL-002 (`NFR-REL-002`):** *Given* an attempted insert violating unique keys or SQL `CHECK` constraints (e.g., `totalAmount != baseAmount + penaltyAmount + organizerFeeAmount`), *When* sent to PostgreSQL, *Then* DB rejects the write.
- **AC-NFR-REL-003 (`NFR-REL-003`):** *Given* a Prisma `P2002`, `P2025`, or unhandled error with query params in URL, *When* caught by `HttpExceptionFilter`, *Then* it emits `{ statusCode, code, message, path, timestamp, requestId }` (`409`/`404`/`500`), strips query strings from `path`, and masks internal error details on `500`.
- **AC-NFR-REL-004 (`NFR-REL-004`):** *Given* uptime SLA, RPO, RTO, backup schedule, and multi-instance Redis Socket.IO adapter targets are `[TBD — Owner Decision Required]`, *When* owner sets these targets, *Then* concrete verification scenarios replace this placeholder.

### 3.3 Performance (`AC-NFR-PERF-*`)
- **AC-NFR-PERF-001 (`NFR-PERF-001`):** *Given* the database schema in [Database Schema](../architecture/db-schema.md), *When* querying pending payments, groups, activities, notifications, or pending invites, *Then* composite/partial indexes exist and repositories enforce `take` caps (`100` / `50` / `20`).
- **AC-NFR-PERF-002 (`NFR-PERF-002`):** *Given* a `150kb` JSON body sent to `POST /auth/signin`, `POST /users`, or `PATCH /users/me/profile`, *When* processed by Express body parsers, *Then* all routes reject with `413 Payload Too Large` (`100kb` uniform JSON limit).
- **AC-NFR-PERF-003 (`NFR-PERF-003`):** *Given* a browser session in `(protected)` routes, *When* Socket.IO connects, *Then* it uses WebSocket transport only (`transports: ["websocket"]`), caches groups for `5m` (`staleTime`), and refreshes via event invalidation instead of continuous REST polling for activities.
- **AC-NFR-PERF-004 (`NFR-PERF-004`):** *Given* latency/throughput SLAs and S3 migration trigger are `[TBD — Owner Decision Required]`, *When* owner establishes numerical targets, *Then* load/performance benchmark criteria will be added here.

### 3.4 Maintainability (`AC-NFR-MNT-*`)
- **AC-NFR-MNT-001 (`NFR-MNT-001`):** *Given* any validation or business-constant change in `packages/shared-schemas/src/**`, *When* running `pnpm shared:build`, *Then* updated schemas/types compile and apply across both `apps/api` and `apps/web`.
- **AC-NFR-MNT-002 (`NFR-MNT-002`):** *Given* changes in `apps/web` or `apps/api`, *When* running `pnpm web:lint`, `pnpm web:build`, `pnpm --filter api exec eslint "src/**/*.ts" "test/**/*.ts"`, and `pnpm api:build`, *Then* zero TypeScript or ESLint errors occur.
- **AC-NFR-MNT-003 (`NFR-MNT-003`):** *Given* a new API module or frontend feature, *When* reviewed against architecture conventions, *Then* NestJS controllers delegate to services/repositories and Next.js pages delegate to `features/` modules.
- **AC-NFR-MNT-004 (`NFR-MNT-004`):** *Given* the current automated test baseline, *When* running `shared-schemas test`, `api test`, and `api test:e2e`, *Then* all suites pass as recorded in [Testing Strategy](../engineering/testing-strategy.md); frontend tests and coverage thresholds remain deferred Post-MVP.

### 3.5 Usability, Accessibility & Motion (`AC-NFR-UX-*`)
- **AC-NFR-UX-001 (`NFR-UX-001`):** *Given* viewports `< 768px` vs `>= 768px`, *When* viewing `(protected)` pages, *Then* desktop shows fixed `w-64` sidebar while mobile hides desktop sidebar and displays sticky `DashboardMobileHeader` + `SidebarMobileDrawer` with zero horizontal overflow.
- **AC-NFR-UX-002 (`NFR-UX-002`):** *Given* OS/browser `prefers-reduced-motion: reduce`, *When* interacting with transitions, skeletons, spinners, or ripples, *Then* `MotionConfig reducedMotion="user"` and `globals.css` disable keyframe animations and smooth scrolling; keyboard Tab focus displays `2px solid var(--brand-accent)` ring and `Escape` closes `NotificationSheet`.
- **AC-NFR-UX-003 (`NFR-UX-003`):** *Given* toggling Light/Dark mode via `ThemeToggle`, *When* viewing amounts across dashboard/group cards, *Then* `.dark` tokens apply cleanly and `₱` values align vertically using `tabular-nums lining-nums`.
- **AC-NFR-UX-004 (`NFR-UX-004`):** *Given* formal WCAG level, browser support matrix, and UI i18n targets are `[TBD — Owner Decision Required]`, *When* finalized, *Then* automated/manual accessibility audit criteria will attach here.

### 3.6 Operations, Deployment & CI (`AC-NFR-OPS-*`)
- **AC-NFR-OPS-001 (`NFR-OPS-001`):** *Given* `JWT_ACCESS_TOKEN` `< 32` chars, invalid `DATABASE_URL`/`DIRECT_URL`/`FRONTEND_URL`, or `NODE_ENV=production` without `GOOGLE_GENERATIVE_AI_API_KEY`, *When* `apps/api` boots, *Then* `envSchema.parse` fails fast before serving traffic.
- **AC-NFR-OPS-002 (`NFR-OPS-002`):** *Given* running API with healthy PostgreSQL & Redis, *When* calling `GET /health`, *Then* it returns `200 { status: "ok", database: "ok", redis: "ok" }`; if Redis fails it returns `200` with `redis: "degraded"`; if PostgreSQL fails it returns `503 Service Unavailable`. Docker images run as non-root `USER node`.
- **AC-NFR-OPS-003 (`NFR-OPS-003`):** *Given* a push to `master`/`features/*` or PR to `master`, *When* `.github/workflows/ci.yml` executes, *Then* `build` (`shared:build`, `shared-schemas test`, `prisma generate`, `web:lint`, `web:build`, API eslint, API unit tests, API `test:e2e`, `api:build`) and `migration-check` (`postgres:16-alpine` `prisma validate` + `prisma migrate deploy`) all pass.
- **AC-NFR-OPS-004 (`NFR-OPS-004`):** *Given* an unhandled exception in API, *When* `HttpExceptionFilter` responds `500`, *Then* response includes `requestId` and server logger writes `"Unhandled request failure <requestId> on <METHOD> <path>"` with stack trace.
- **AC-NFR-OPS-005 (`NFR-OPS-005`):** *Given* production hosting, log aggregation, alerting, and migration/rollback SOPs are `[TBD — Owner Decision Required]`, *When* defined, *Then* operational readiness checks will be linked to this criterion.

---

## 4. Reusable Acceptance Criteria Template (Future Features & Bug Fixes)

Use this template for every new backlog ticket (`BL-*`) or bug fix (`ISS-*`) before implementation begins:

```markdown
### AC-<FEATURE-OR-ISSUE-ID>: <Short Title>
- **Linked Requirement / Issue:** `FR-*` / `NFR-*` / `ISS-*` / `BL-*`
- **Owner & Target:** `[TBD or Name]` | `[Target Milestone]`
- **Affected Layers:** `packages/shared-schemas` / `apps/api` / `apps/web` / `prisma`

#### Scenario 1: Happy Path
- **Given** <initial role, DB state, plan tier, and preconditions>
- **When** <user action or API call with exact valid payload>
- **Then** <expected HTTP status/DB state/UI feedback/WebSocket event>

#### Scenario 2: Validation & Input Boundaries
- **Given** <invalid, missing, or out-of-range inputs>
- **When** <submission occurs>
- **Then** <exact Zod error message / 400 response / zero DB mutation>

#### Scenario 3: Authorization & Role Isolation
- **Given** <unauthenticated caller, wrong role (non-organizer/non-recipient), or non-member>
- **When** <action is attempted>
- **Then** <401 / 403 / 404 denial and no leaked sensitive fields>

#### Scenario 4: State Transitions, Concurrency & Edge Cases
- **Given** <stale state, duplicate concurrent submission, or domain edge case (e.g., cash-first, organizer self-attestation, plan limit)>
- **When** <concurrent or out-of-order requests arrive>
- **Then** <atomic lock/CAS outcome, 409 conflict handling, and audit log consistency>

#### Verification Evidence Required
- [ ] Shared schema / unit tests (`pnpm --filter api test`)
- [ ] Lint & build checks (`pnpm shared:build`, `pnpm web:lint`, `pnpm web:build`, `pnpm api:lint`, `pnpm api:build`)
- [ ] Integration / manual UI walkthrough against updated docs
```
