# Functional Requirements

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/prisma/schema.prisma`, `apps/api/src/main.ts`, `apps/api/src/modules/**`, `packages/shared-schemas/src/**`, `apps/web/src/app/**`, `apps/web/src/features/**`, `apps/web/src/shared/constants/**` |
| **Related Docs** | [Non-Functional Requirements](./non-functional-requirements.md), [Acceptance Criteria](./acceptance-criteria.md), [PRD](../product/prd.md), [MVP Scope](../product/mvp-scope.md), [User Flow](../design/user-flow.md), [API Design](../architecture/api-design.md), [DB Schema](../architecture/db-schema.md), [Known Issues](../project-management/known-issues.md) |

---

## 1. Maturity Legend & Conventions

Every capability in this catalog is assigned one of the following verified maturity labels:

| Maturity Label | Definition |
| --- | --- |
| **Implemented & Active** | Live end-to-end across backend, database/shared schemas, and frontend UI in the working tree. |
| **Backend-Enforced / UI Coming Soon** | Business rule or gate is enforced by backend API/DB (`SubscriptionPlan` limits, `PREMIUM` AI guard), while upgrade/checkout UI displays "Coming Soon". |
| **Intentional Manual Process** | Deliberate human/off-platform workflow by product design (4-stage non-custodial money movement with 0% platform cuts; email-based account recovery via `support@siklo.ph`). |
| **Scaffolded / Stubbed** | Code artifacts exist (`S3Service` in `apps/api/src/infrastructure/s3/`) without active routes or UI wiring. |
| **Not Implemented / Out of Scope** | Referenced in pricing/enum metadata or roadmap concepts without implementation (billing checkout, scheduled reminders, exportable reports, advance payout requests). |

Canonical domain terminology matches `apps/api/prisma/schema.prisma`: `User`, `Group`, `Membership`, `Round`, `Payment`, `Invite`, `Activity`, `Notification`, `Organizer`, `Member`, `Beneficiary`, `Cycle`, `BillingCycle`, `PayoutSequence`, `PaymentMethodType`, `PaymentStatus`, `PaymentVerificationSource`, `RoundStatus`, `InviteStatus`, `ActivityType`, `NotificationType`, `SubscriptionPlan`.

---

## 2. Functional Requirements Index

| Prefix | Domain | ID Range | Count |
| --- | --- | --- | --- |
| `FR-AUTH-*` | Authentication, Session & Recovery | `FR-AUTH-001` .. `FR-AUTH-006` | 6 |
| `FR-USR-*` | User Profile, Payout Accounts & Plans | `FR-USR-001` .. `FR-USR-005` | 5 |
| `FR-GRP-*` | Groups, Rules, Turn Modes & Cycles | `FR-GRP-001` .. `FR-GRP-012` | 12 |
| `FR-INV-*` | Invitations & Circle Onboarding | `FR-INV-001` .. `FR-INV-006` | 6 |
| `FR-PAY-*` | Contributions, Penalties & Verification | `FR-PAY-001` .. `FR-PAY-008` | 8 |
| `FR-OUT-*` | Payout Disbursement & Confirmation | `FR-OUT-001` .. `FR-OUT-004` | 4 |
| `FR-ACT-*` | Group Activity Feed & Announcements | `FR-ACT-001` .. `FR-ACT-003` | 3 |
| `FR-NOTIF-*` | Real-Time & In-App Notifications | `FR-NOTIF-001` .. `FR-NOTIF-005` | 5 |
| `FR-AI-*` | Siklo AI Copilot & Group Drafting | `FR-AI-001` .. `FR-AI-002` | 2 |
| `FR-MKT-*` | Public Pages, Simulator, Help & Reports | `FR-MKT-001` .. `FR-MKT-008` | 8 |

---

## 3. Authentication, Session & Recovery (`FR-AUTH-*`)

### FR-AUTH-001: User Registration & Initial Session Issuance
- **Actor:** Guest (Unauthenticated User)
- **Trigger:** Submits sign-up form on `/signup` or sends `POST /users`.
- **Verified Behavior:** Validates payload against `createUserSchema` (plus client-side `confirmPassword` match in `signupSchema`), enforces signup rate limit (`5` requests per `3600s` per IP), rejects duplicate email (`409 Conflict`), hashes password with `bcrypt` (cost `10`), creates `User` with `subscriptionPlan = FREE` and `sessionVersion = 0`, issues signed JWT (`1d` expiry) in `access_token` HttpOnly cookie, and redirects UI to `/dashboard` after `1000ms`.
- **Exact Validation / Business Rules:**
  - `name`: trimmed string, `2..100` chars.
  - `email`: trimmed, lowercased valid email, `1..255` chars, unique in `User`.
  - `password`: string `8..72` chars (`confirmPassword` required on frontend).
  - `contactNumber`: trimmed 11-digit PH mobile string matching `/^09\d{9}$/`, unique in `User` (Prisma `P2002` mapped to `409 Conflict`).
  - `acceptedPolicies`: required `true` on `createUserSchema` only (`2026-12-19`, uncommitted); `UsersService.createUser` strips it and server-stamps `termsAcceptedAt`, `privacyAcceptedAt`, and `policyVersion` (`POLICY_VERSION` `"2026-12-19"`).
  - `avatarUrl`: omitted from `createUserSchema` (configured later in Settings); `POST /users` uses the standard `100kb` JSON body limit.
  - Rate-limit quota (`signup`) maintained canonically in [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback).
- **Code Reference:** `packages/shared-schemas/src/auth/signup.schema.ts`, `packages/shared-schemas/src/common/identifier.schema.ts`, `apps/api/src/modules/users/users.controller.ts` (`createUser`), `apps/api/src/modules/users/users.service.ts` (`createUser`), `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts`, `apps/web/src/features/auth/signup/hooks/useSignup.ts`, `apps/web/src/features/auth/signup/types/signup.types.ts`
- **Status:** **Implemented & Active**

### FR-AUTH-002: User Sign-In & Credential Rate Limiting
- **Actor:** Guest (Registered User)
- **Trigger:** Submits sign-in form on `/signin` or sends `POST /auth/signin`.
- **Verified Behavior:** Checks 3 login rate-limit buckets (`900s` window each): `login` (`ip:<ip>:email:<email>`, `5`), `loginIp` (`ip:<ip>`, `20`), and `loginEmail` (`email:<email>`, `20`). Looks up `User` by normalized lowercase email; if not found, runs `bcrypt.compare` against `DUMMY_BCRYPT_HASH` to mitigate email-enumeration timing leaks before throwing `401 Unauthorized`. On valid credentials, resets `login` and `loginEmail` (**not** `loginIp`), sets `access_token` HttpOnly cookie (`maxAge: 86,400,000ms`), and returns `{ message: "Login successful" }`; UI redirects to `/dashboard` after `1200ms`. On `UnauthorizedException`, consumes `1` failure point across all `3` buckets.
- **Exact Validation / Business Rules:**
  - `email`: trimmed, lowercased valid email, min `1` char.
  - `password`: string `1..72` chars.
  - JSON body limited to `100kb` on `POST /auth/signin`.
  - Cross-origin unsafe request blocked with `403` if `Origin !== FRONTEND_URL` origin.
- **Code Reference:** `packages/shared-schemas/src/auth/signin.schema.ts`, `apps/api/src/modules/auth/auth.controller.ts` (`signIn`), `apps/api/src/modules/auth/auth.service.ts` (`signIn`), `apps/api/src/modules/auth/auth.constants.ts`, `apps/web/src/features/auth/signin/hooks/useSignin.ts`
- **Status:** **Implemented & Active**

### FR-AUTH-003: Authenticated Route Guard & `sessionVersion` Enforcement
- **Actor:** Authenticated User / Unauthenticated Caller
- **Trigger:** Any request to a `@UseGuards(JwtAuthGuard)` endpoint, WebSocket handshake, or navigation to `(protected)` routes (`/dashboard`, `/group/**`, `/invites`, `/assistance`, `/chat`, `/settings`).
- **Verified Behavior:** Backend extracts `access_token` cookie, verifies JWT signature/expiry via `JWT_ACCESS_TOKEN`, queries `User.sessionVersion` by `payload.sub`, and rejects missing, invalid, expired, or stale-`sessionVersion` tokens with `401 Unauthorized`. Frontend `(protected)/layout.tsx` calls `useAuthGuard` (`GET /users/me`); `401` responses trigger redirect to `/signin`, while non-401 failures render a Retry panel.
- **Exact Validation / Business Rules:**
  - `payload.sessionVersion === user.sessionVersion` is required on every guarded HTTP request and Socket.IO handshake.
  - Protected frontend prefixes: `/dashboard`, `/group`, `/invites`, `/assistance`, `/chat`, `/settings`.
- **Code Reference:** `apps/api/src/commons/guards/jwt-auth.guard.ts`, `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/web/src/app/(protected)/layout.tsx`, `apps/web/src/features/auth/shared/hooks/useAuthGuard.ts`, `apps/web/src/shared/lib/axios.ts`, `apps/web/src/shared/constants/navigation-motion.constants.ts`
- **Status:** **Implemented & Active**

### FR-AUTH-004: Sign-Out & Global Session Revocation
- **Actor:** Authenticated User (or Client with `access_token` cookie)
- **Trigger:** Confirms sign-out in `SignOutModal` or sends `POST /auth/signout`.
- **Verified Behavior:** Middleware enforces same-origin check on `POST /auth/signout` whenever `access_token` cookie is present or `Origin` header is set. If `access_token` verifies cleanly, backend increments `User.sessionVersion`, disconnects all active Socket.IO connections for that `userId`, and clears `access_token` cookie. In the browser, `useSignOut` calls `queryClient.cancelQueries()` and hard-reloads `/` via `window.location.replace("/")` (`queryClient.clear()` runs only on the non-`window` fallback branch).
- **Exact Validation / Business Rules:**
  - `POST /auth/signout` does not require a valid active token to clear the cookie (tolerates already-expired cookies) and `useSignOut` treats `401` on sign-out gracefully.
- **Code Reference:** `apps/api/src/modules/auth/auth.controller.ts` (`signOut`), `apps/api/src/modules/auth/auth.service.ts` (`signOut`), `apps/api/src/modules/auth/auth.repository.ts` (`incrementSessionVersion`), `apps/web/src/features/auth/signout/hooks/useSignOut.ts`, `apps/web/src/features/auth/signout/components/SignOutModal.tsx`
- **Status:** **Implemented & Active**

### FR-AUTH-005: Password Change & Forced Re-Authentication
- **Actor:** Authenticated User
- **Trigger:** Submits password form on `/settings?tab=security` or sends `PATCH /users/me/password`.
- **Verified Behavior:** Enforces rate limit (`5` attempts per `900s` per `userId`). Verifies `currentPassword` against stored bcrypt hash (`401 Unauthorized` on mismatch). Hashes `newPassword` (`bcrypt` cost `10`), updates `User.password` and atomically increments `User.sessionVersion`, disconnects user sockets, clears `access_token` cookie, and redirects frontend to `/signin`.
- **Exact Validation / Business Rules:**
  - `currentPassword`, `newPassword`, `confirmNewPassword`: each `8..72` chars.
  - `newPassword !== currentPassword` and `newPassword === confirmNewPassword`.
  - Axios interceptor skips auto-redirect on `401` for `/users/me/password` so inline wrong-current-password errors display properly.
- **Code Reference:** `packages/shared-schemas/src/auth/password.schema.ts`, `apps/api/src/modules/users/users.controller.ts` (`changeUserPassword`), `apps/api/src/modules/users/users.service.ts` (`changeUserPassword`), `apps/api/src/modules/users/users.repository.ts` (`changePassword`), `apps/web/src/features/settings/hooks/useSecuritySettings.ts`, `apps/web/src/shared/lib/axios.ts`
- **Status:** **Implemented & Active**

### FR-AUTH-006: Manual Support-Assisted Password Recovery
- **Actor:** Guest (Locked-out User)
- **Trigger:** Navigates to `/forgot-password`.
- **Verified Behavior:** Displays intentional manual recovery instructions directing the user to email `support@siklo.ph` from their registered email address with their full name (including a `mailto:` CTA and Back to Sign In link). No automated password-reset email service is wired.
- **Exact Validation / Business Rules:**
  - Static UI card; no API endpoint exists for self-service password reset tokens or email dispatch.
- **Code Reference:** `apps/web/src/app/forgot-password/page.tsx`, `apps/web/src/features/auth/forgot-password/components/ForgotPasswordForm.tsx`, `apps/web/src/features/auth/forgot-password/ui/ForgotPasswordCard.tsx`
- **Status:** **Intentional Manual Process** (automated self-service reset is **Not Implemented / Out of Scope**)

---

## 4. User Profile, Payment Accounts & Plans (`FR-USR-*`)

### FR-USR-001: Current User Profile Retrieval
- **Actor:** Authenticated User
- **Trigger:** Calls `GET /users/me` via `useGetCurrentName`.
- **Verified Behavior:** Returns current user's `id`, `email`, `name`, `avatarUrl`, `subscriptionPlan`, `contactNumber`, `paymentAccounts`, and `createdAt`, omitting `password` and `sessionVersion`. Throws `404 NotFoundException` if record does not exist.
- **Exact Validation / Business Rules:**
  - Guarded by `JwtAuthGuard`.
- **Code Reference:** `apps/api/src/modules/users/users.controller.ts` (`getCurrentUserName`), `apps/api/src/modules/users/users.service.ts` (`getCurrentUserName`), `apps/api/src/modules/users/users.repository.ts` (`findUserById`), `apps/web/src/features/users/hooks/useGetCurrentName.ts`
- **Status:** **Implemented & Active**

### FR-USR-002: Profile Settings & Cropped Avatar Update
- **Actor:** Authenticated User
- **Trigger:** Edits profile or crops/removes avatar in `ProfileEditSheet` (`/settings?tab=profile`) or sends `PATCH /users/me/profile`.
- **Verified Behavior:** Validates input against `userProfileSettingSchema` (`signupBaseSchema.omit({ password: true })` + optional `currentPassword` required when changing `email`), validates any new `avatarUrl` key on S3 before updating `User` (deleting replaced/removed old keys after update), invalidates `["current-name"]` and `["groups"]`, and on email change increments `sessionVersion`, disconnects WS, and refreshes `access_token`. `AvatarUploader` + `AvatarCropModal` crops selected PNG/JPG/WEBP files (`<= 5MB` raw upload) into a `400x400` JPEG `Blob` (`<= 2MB`) and uploads directly to S3 on Save.
- **Exact Validation / Business Rules:**
  - `name`: `2..100` chars; `email`: valid lowercase email `1..255` chars; `contactNumber`: `/^09\d{9}$/`.
  - `avatarUrl`: optional/nullable `safeAvatarUrlSchema` (empty string, `null`, or valid S3 key `users/{userId}/avatar/{uuid}.{ext}`, verified on S3 for size/MIME/magic bytes).
  - Route `PATCH /users/me/profile` uses uniform `100kb` JSON limit; duplicate `email` or `contactNumber` maps Prisma `P2002` to `409 Conflict`.
- **Code Reference:** `packages/shared-schemas/src/auth/signup.schema.ts`, `apps/api/src/modules/users/users.controller.ts` (`updateProfileSettings`), `apps/api/src/main.ts`, `apps/web/src/features/settings/components/AvatarUploader.tsx`, `apps/web/src/features/settings/utils/cropImage.ts`, `apps/web/src/features/settings/hooks/useProfileSettings.ts`
- **Status:** **Implemented & Active**

### FR-USR-003: Personal Receiving & Payout Payment Accounts
- **Actor:** Authenticated User (Organizer or Member)
- **Trigger:** Saves GCash, Maya, or Bank details on `/settings?tab=payments` or sends `PATCH /users/me/payment-accounts`.
- **Verified Behavior:** Validates payload with `paymentAccountDetailsSchema`, stores JSON object in `User.paymentAccounts`, and invalidates `["current-name"]` and `["groups"]`. Saved digital accounts unlock `E_WALLET` and/or `BANK_TRANSFER` channels during group creation/editing and appear to the Organizer inside `DisbursePayoutModal`.
- **Exact Validation / Business Rules:**
  - Fields: `gcashName`, `gcashNumber`, `mayaName`, `mayaNumber`, `bankName`, `bankAccountNumber`.
  - Account names: optional or `""`, max `100` chars.
  - Account numbers: GCash/Maya `""` or `/^09\d{9}$/`; Bank `""` or `/^\d{7,15}$/`.
  - `.superRefine`: at least one of `gcashNumber`, `mayaNumber`, or `bankAccountNumber` must be non-empty.
- **Code Reference:** `packages/shared-schemas/src/users/payment-accounts.schema.ts`, `packages/shared-schemas/src/common/has-usable-payment-account.ts`, `apps/api/src/modules/users/users.controller.ts` (`updatePaymentAccounts`), `apps/web/src/features/settings/hooks/usePaymentSettings.ts`
- **Status:** **Implemented & Active**

### FR-USR-004: Subscription Plan Limits & Paid Tier Availability
- **Actor:** Authenticated User (`User.subscriptionPlan`: `FREE` | `PRO` | `PREMIUM`)
- **Trigger:** Creating a group (`POST /groups`), updating `maxMembers` (`PATCH /groups/:id`), accessing `/chat` (`POST /chat`), or viewing plan status on `/settings` and `/pricing`.
- **Verified Behavior:** `GroupsCoreService` resolves `SUBSCRIPTION_PLAN_LIMITS` via `resolveSubscriptionPlanKey(user.subscriptionPlan)` (defaulting unknown/null to `FREE`). Active owned groups count only non-completed owned groups (`!computeGroupCompletion(group).isComplete`). Exceeding limits throws `403 Forbidden`. All new users start on `FREE`; `PRO` and `PREMIUM` display "Coming Soon" badges with no self-serve checkout or subscription billing endpoint.
- **Exact Validation / Business Rules:**
  - `FREE` ("Starter"): `maxActiveOwnedGroups: 1`, `maxMembersPerGroup: 10`.
  - `PRO` ("Pro"): `maxActiveOwnedGroups: 5`, `maxMembersPerGroup: 25` (`₱99/mo` / `₱79/mo` yearly display).
  - `PREMIUM` ("Premium"): `maxActiveOwnedGroups: null` (unlimited), `maxMembersPerGroup: 50` (`₱199/mo` / `₱159/mo` yearly display), plus `POST /chat` AI access.
- **Code Reference:** `packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `apps/api/src/modules/groups/services/groups-core.service.ts`, `apps/api/src/modules/ai/ai.service.ts`, `apps/web/src/shared/constants/subscription-plan.constants.ts`, `apps/web/src/features/settings/components/ProfileSettings.tsx`
- **Status:** **Backend-Enforced / UI Coming Soon** (billing checkout & self-serve plan upgrades are **Not Implemented / Out of Scope**)

### FR-USR-005: Manual Account Deletion Request
- **Actor:** Authenticated User
- **Trigger:** Follows account deletion instructions in `/help`, `/assistance`, or `/policy`.
- **Verified Behavior:** Instructs users to email `support@siklo.ph` from their registered address; personal details are manually anonymized while historical group ledger entries may be preserved for transparency. No self-serve `DELETE /users/me` endpoint exists.
- **Exact Validation / Business Rules:**
  - Support-handled process only.
- **Code Reference:** `apps/web/src/features/help-support/constants/help.constants.ts`, `apps/web/src/features/policy/constants/policy.constants.ts`
- **Status:** **Intentional Manual Process**

---

## 5. Groups, Rules, Turn Modes & Cycles (`FR-GRP-*`)

### FR-GRP-001: Group Creation, Cash-First Defaults & Capacity Limits
- **Actor:** Authenticated User (becomes `Organizer`)
- **Trigger:** Submits the 3-step Create Group wizard on `/group/create` or sends `POST /groups`.
- **Verified Behavior:** Inside a DB transaction, locks `User` row `FOR UPDATE` (`lockUserForUpdate`), checks digital channel prerequisites (`FR-GRP-002`), checks plan active owned group count & `maxMembers` (`FR-USR-004`), checks `GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser` (`3`, `409 Conflict`) when `isOrganizerParticipating === true`, verifies `Group.name` uniqueness (`409 Conflict`), generates a 12-char uppercase hex `inviteCode`, creates `Group` with `startDate = null`, handles organizer participation (`FR-GRP-003`), records initial `Activity`, and broadcasts `activity.created`.
- **Exact Validation / Business Rules:**
  - `name`: `3..50` chars, globally unique (`Group.name`).
  - `description`: optional, max `500` chars.
  - `contributionAmount`: integer `50..10,000` (PHP).
  - `cycleDuration`: integer `1..10` (`GROUP_RULE_LIMITS.maxCyclesPerGroup`) enforced across UI, Zod, and PostgreSQL `CHECK`.
  - `billingCycle`: `DAILY` (1d), `WEEKLY` (7d), `BIMONTHLY` (15d), `MONTHLY` (30d), `QUARTERLY` (90d).
  - `payoutSequence`: `MANUAL`, `RANDOM`, `FREECHOOSING`.
  - `maxMembers`: integer `3..50` (further capped by plan `maxMembersPerGroup`).
  - `allowedPaymentMethods`: non-empty subset of `["E_WALLET", "BANK_TRANSFER", "CASH"]`, default `["CASH"]`.
  - `paymentDetails`: optional, max `500` chars (auto-built from `User.paymentAccounts` in UI controller).
  - `gracePeriodDays`: integer `0..7`, default `0`.
  - `latePenaltyAmount`: integer `0..10` (% per overdue day), default `0`.
  - DB CHECK constraints enforce `contributionAmount > 0`, `cycleDuration >= 1`, `maxMembers >= 3`, `gracePeriodDays >= 0`, `latePenaltyAmount >= 0`, `organizerFeeAmount >= 0`.
- **Code Reference:** `packages/shared-schemas/src/groups/create-group.schema.ts`, `packages/shared-schemas/src/constants/subscription-plan.constants.ts`, `apps/api/src/modules/groups/groups.controller.ts` (`createGroup`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`createGroup`), `apps/api/src/commons/utils/generateInviteCode.ts`, `apps/web/src/features/groups/hooks/useCreateGroupController.ts`, `apps/web/src/features/groups/components/forms/CreateGroupBasicsFields.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-002: Organizer Digital Payment Channel Gating
- **Actor:** Organizer
- **Trigger:** Selecting `allowedPaymentMethods` on group creation (`POST /groups`) or group edit (`PATCH /groups/:id`).
- **Verified Behavior:** `CASH` is always permitted without saved payout accounts (`getDefaultAllowedPaymentMethods` includes `CASH` plus any configured digital channels). Enabling `E_WALLET` requires `gcashNumber` or `mayaNumber` in `User.paymentAccounts`; enabling `BANK_TRANSFER` requires `bankAccountNumber`. Missing accounts cause `403 Forbidden` on backend and lock unconfigured buttons in UI with a direct link to `/settings?tab=payments`.
- **Exact Validation / Business Rules:**
  - `hasPaymentAccountForMethod` returns `true` for `CASH`; checks `gcashNumber`/`mayaNumber` for `E_WALLET` and `bankAccountNumber` for `BANK_TRANSFER`.
- **Code Reference:** `packages/shared-schemas/src/common/has-usable-payment-account.ts`, `apps/api/src/modules/groups/services/groups-core.service.ts` (`assertAllowedMethodsConfigured`), `apps/web/src/features/groups/components/forms/GroupPaymentMethodSelector.tsx`, `apps/web/src/features/groups/components/forms/EditGroupPaymentFields.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-003: Participating vs. Manager-Only Organizer & One-Time Fee
- **Actor:** Organizer
- **Trigger:** Selects "Participating Saver" or "Manager Only" during group creation (`POST /groups`).
- **Verified Behavior:**
  - When `isOrganizerParticipating = true`: `organizerFeeAmount` must be `0` (`createGroupSchema` rejects `> 0`); Organizer is automatically inserted into `Membership` at `position = 1` (counting toward member capacity and active joined groups) and receives a payout turn.
  - When `isOrganizerParticipating = false`: `organizerFeeAmount` is required (`1..1,000` PHP integer); Organizer is NOT created as a `Membership`, cannot join the group as a member (`403 Forbidden`), cannot submit payments or select slots, and acts strictly as facilitator.
- **Exact Validation / Business Rules:**
  - `isOrganizerParticipating: true` + `organizerFeeAmount > 0` -> Zod validation error.
  - `isOrganizerParticipating: false` + `organizerFeeAmount <= 0` -> Zod validation error / `400 BadRequestException`.
  - `organizerFeeAmount` max `1000`.
- **Code Reference:** `packages/shared-schemas/src/groups/create-group.schema.ts` (`validateOrganizerFee`), `apps/api/src/modules/groups/services/groups-core.service.ts`, `apps/api/src/modules/groups/services/groups-members.service.ts`, `apps/web/src/features/groups/components/forms/OrganizerParticipationSelector.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-004: User Groups List & Computed Status Filtering
- **Actor:** Authenticated User (Organizer or Member)
- **Trigger:** Opens `/dashboard`, `/group`, or calls `GET /groups?status=ACTIVE|PENDING|COMPLETED`.
- **Verified Behavior:** Queries all groups where user is `organizerId` or has a `Membership`, computes `isCycleDone` via `computeGroupCompletion(group)` and derives `status` (`COMPLETED` if `isCycleDone`, else `ACTIVE` if `startDate` is set, else `PENDING`). Optionally filters server-side by `status` query parameter (`groupStatusQuerySchema`); UI `GroupListUI` fetches all groups and filters client-side across All / Active / Pending / Completed tabs.
- **Exact Validation / Business Rules:**
  - Query param `status` validated by `groupStatusQuerySchema` (`ACTIVE | PENDING | COMPLETED | undefined`).
- **Code Reference:** `apps/api/src/modules/groups/groups.controller.ts` (`getUserGroup`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`getUsersGroup`), `apps/api/src/modules/groups/groups.repository.ts` (`getUserGroup`), `apps/web/src/features/groups/ui/GroupListUI.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-005: Group Detail View & Member Payment Account Privacy
- **Actor:** Group Organizer or Member
- **Trigger:** Navigates to `/group/[groupId]` or sends `GET /groups/:id`.
- **Verified Behavior:** Validates `id` is UUID (`ParseUUIDPipe`), verifies caller is `organizerId` or has a `Membership` (`404 NotFoundException` if not), returns group metadata, organizer summary, ordered `memberships`, `rounds`, `payments`, and computed `nextPayoutee`. Redacts `inviteCode` for non-organizers, `user.paymentAccounts` for peers, payment proof/ref/rejection fields for peers, and round disbursement proof/ref/notes for non-organizer/non-recipient callers.
- **Exact Validation / Business Rules:**
  - Non-members / non-organizers receive `404 Group not found`.
  - `canViewPaymentAccounts = group.organizerId === userId || member.userId === userId`.
- **Code Reference:** `apps/api/src/modules/groups/groups.controller.ts` (`getGroupById`), `apps/api/src/modules/groups/services/groups-core.service.ts` (`getGroupById`), `apps/api/src/commons/utils/computeNextPayoutee.ts`, `apps/web/src/features/groups/ui/GroupDetailsUI.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-006: Group Editing & Post-Start Parameter Lock
- **Actor:** Organizer
- **Trigger:** Submits `EditGroupModal` or sends `PATCH /groups/:id`.
- **Verified Behavior:** Locks `Group` `FOR UPDATE`, verifies `group.organizerId === userId` (`403 Forbidden`), and blocks editing completed groups (`409 Conflict`: `'Cannot edit a group whose cycle has already completed'`). Before `startDate` is set, allows updating all `updateGroupSchema` fields while enforcing plan `maxMembers`, minimum capacity (`max(memberships.length, highestOccupiedPosition)` -> `409 Conflict` if smaller), digital channel account gating, and unique `Group.name`. After `startDate` is set, rejects edits to `name`, `contributionAmount`, `maxMembers`, `billingCycle`, `payoutSequence`, `gracePeriodDays`, or `latePenaltyAmount` with `400 BadRequestException` (allowing only `description`, `allowedPaymentMethods`, `paymentDetails`), and logs/broadcasts an `ANNOUNCEMENT` activity.
- **Exact Validation / Business Rules:**
  - UI `GroupHeroHeader` only shows the `Edit` button when `isOrganizer && !hasStarted`.
  - `updateGroupSchema` mirrors `createGroupBaseSchema` bounds (optional fields).
- **Code Reference:** `packages/shared-schemas/src/groups/update-group.schema.ts`, `apps/api/src/modules/groups/services/groups-core.service.ts` (`updateGroup`), `apps/web/src/features/groups/hooks/useEditGroupForm.ts`, `apps/web/src/features/groups/components/details/elements/GroupHeroHeader.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-007: Pre-Start Group Deletion
- **Actor:** Organizer
- **Trigger:** Confirms `DeleteGroupDialog` or sends `DELETE /groups/:id`.
- **Verified Behavior:** Locks `Group` `FOR UPDATE`, verifies caller is `organizerId` (`403 Forbidden`), rejects started groups (`409 Conflict`), rejects groups where other members remain joined (`409 Conflict`), and deletes `Group` (with child tables cascaded by PostgreSQL `ON DELETE CASCADE`) inside a transaction.
- **Exact Validation / Business Rules:**
  - Backend throws `409 Conflict` if `group.startDate` is set OR if any other member remains joined (`group.memberships.some((m) => m.userId !== userId)`); frontend `GroupInfoOrganizerSection` likewise renders `DeleteGroupDialog` only when `membershipsCount <= 1` (`isOnlyOrganizerLeft`).
- **Code Reference:** `apps/api/src/modules/groups/services/groups-core.service.ts` (`deleteGroup`), `apps/web/src/features/groups/components/details/elements/GroupInfoOrganizerSection.tsx`, `apps/web/src/features/groups/components/details/DeleteGroupDialog.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-008: Free-Choosing Slot Selection & Re-Selection
- **Actor:** Participating Member (including Participating Organizer)
- **Trigger:** Clicks `Select Slot #<N>` in `TurnActionPanel` or sends `PATCH /groups/:id/members/me/slot`.
- **Verified Behavior:** Locks `Group` `FOR UPDATE`, verifies caller has a `Membership` (`403` for non-participating organizer, `404` for non-member), verifies `!group.startDate` (`409`), verifies `payoutSequence === 'FREECHOOSING'` (`409`), validates `1 <= position <= maxMembers` (`409`), rejects taken slots (`409`), updates `Membership.position` (guarded by `@@unique([groupId, position])`), and logs/broadcasts `ROTATED` activity (`Selected Slot #<position>`). Selecting one's current slot is a no-op returning success without extra activity.
- **Exact Validation / Business Rules:**
  - `selectSlotSchema`: `position` integer `>= 1`.
- **Code Reference:** `packages/shared-schemas/src/groups/update-group.schema.ts`, `apps/api/src/modules/groups/services/groups-turns.service.ts` (`selectSlot`), `apps/web/src/features/groups/components/details/showcase/TurnActionPanel.tsx`
- **Status:** **Implemented & Active**

### FR-GRP-009: Pre-Start Member Removal
- **Actor:** Organizer
- **Trigger:** Removes a member via `TurnDetailBeneficiary` or sends `DELETE /groups/:id/members/:memberUserId`.
- **Verified Behavior:** Locks `Group` `FOR UPDATE`, verifies caller is `organizerId` (`403`), blocks self-removal (`403`), blocks removal after `startDate` (`409`), verifies target `Membership` exists (`404`), deletes `Membership`, marks any `ACCEPTED` or `PENDING` `Invite` for that user in the group as `CANCELLED`, logs/broadcasts `ROTATED` activity, and calls `WebsocketService.evictUserFromGroup(memberUserId, groupId)`.
- **Exact Validation / Business Rules:**
  - Cannot remove organizer (`memberUserId === organizerUserId` -> `403`).
  - Cannot remove members once cycle has started (`startDate !== null` -> `409`).
- **Code Reference:** `apps/api/src/modules/groups/groups.controller.ts` (`removeMember`), `apps/api/src/modules/groups/services/groups-members.service.ts` (`removeMember`), `apps/api/src/modules/websocket/websocket.service.ts` (`evictUserFromGroup`)
- **Status:** **Implemented & Active**

### FR-GRP-010: Cycle Start, Turn Order Lock & Round Generation
- **Actor:** Organizer
- **Trigger:** Clicks `Start Cycle` in `GroupInfoOrganizerSection` or sends `POST /groups/:id/cycles`.
- **Verified Behavior:** Via `GroupsCycleService`, locks `Group` `FOR UPDATE`, verifies `organizerId === userId` (`403`), verifies `!group.startDate` (`409`), and verifies `memberships.length >= 3` (`409`). Finalizes member turn positions (`RANDOM` uses `node:crypto` `randomInt` Fisher-Yates shuffle + two-phase position update; `MANUAL` and `FREECHOOSING` compact positions into `1..N`), cancels leftover `PENDING` `Invite` rows, generates `cycleDuration * N` `Round` rows, sets `startDate = now` and `inviteCode = null`, logs/broadcasts `CYCLE_STARTED`, and sends `ANNOUNCEMENT` notifications.
- **Exact Validation / Business Rules:**
  - Minimum `3` participating members (`GROUP_RULE_LIMITS.minMembersPerGroup`).
  - `inviteCode` cleared (`null`) on start so late joins via code are permanently closed.
  - Note: For `FREECHOOSING` groups started with gaps (e.g., members in slots `1, 3, 5`), compaction re-numbers positions sequentially (`1, 2, 3`) preserving relative order.
- **Code Reference:** `apps/api/src/modules/groups/services/groups-cycle.service.ts` (`startGroupCycle`), `apps/api/src/modules/groups/utils/shuffleMembers.ts`, `packages/shared-schemas/src/common/penalty-calculator.ts` (`calculateRoundTargetDate`), `packages/shared-schemas/src/enums/billing-cycle.ts`
- **Status:** **Implemented & Active**

### FR-GRP-011: Cycle Completion Computation & Closure
- **Actor:** System (triggered during `confirmPayoutReceipt`, `getUsersGroup`, `createGroup`, `joinGroup`, `sendAnnouncement`)
- **Trigger:** Evaluates `computeGroupCompletion(group)`.
- **Verified Behavior:** Marks a group complete (`isComplete = true`) only when ALL conditions hold: `startDate` is set, `memberCount > 0`, `verifiedPayments >= cycleDuration * memberCount * memberCount`, all non-organizer members have at least one `VERIFIED` payment with `organizerFeeAmount >= group.organizerFeeAmount` (when `organizerFeeAmount > 0`), and `paidRounds` (`RoundStatus.RECEIVED`) `>= memberCount * cycleDuration`. Upon final turn receipt confirmation, emits `CYCLE_CLOSED` activity and sends `ANNOUNCEMENT` notifications to all members and the organizer.
- **Exact Validation / Business Rules:**
  - Completed groups do not count against `maxActiveOwnedGroups` or `maxActiveJoinedGroupsPerUser`, and close group announcements (`409 Conflict`).
- **Code Reference:** `packages/shared-schemas/src/common/group-completion.ts`, `apps/api/src/modules/payments/services/payments-payout.service.ts`, `apps/api/src/modules/groups/services/groups-turns.service.ts`
- **Status:** **Implemented & Active**

### FR-GRP-012: Multi-Group Dashboard, Agenda & Turn Showcase UI
- **Actor:** Authenticated User (Organizer or Member)
- **Trigger:** Views `/dashboard`, `/group`, or `/group/[groupId]`.
- **Verified Behavior:** Aggregates user's active/completed groups into Dashboard KPI cards (`NextPayoutCard`, `ActiveGroupsCard`, `TotalSavingsCard`, `SavingsFlowCard`), action alerts (`ActionRequiredBanner` for overdue payments and pending payout receipt confirmations), `OrganizerActionCenter` (pending verifications, ready disbursements, ready-to-start groups), `RotationAgendaList`, `DashboardActivityFeed` (renders top `4` recent events via `slice(0, 4)`, from up to `8` derived items), and per-group `GroupTurnShowcase` (`TurnQueue` + `TurnDetailPanel` + `GroupRoundsStatusCard` + `DigitalPayoutNoticeBanner`).
- **Exact Validation / Business Rules:**
  - Users with `0` groups see `DashboardOnboardingCard`.
  - Users in digital-only circles without matching `User.paymentAccounts` see `DigitalPayoutNoticeBanner` linking to `/settings?tab=payments`.
- **Code Reference:** `apps/web/src/features/dashboard/ui/DashboardUI.tsx`, `apps/web/src/features/dashboard/hooks/useDashboardData.ts`, `apps/web/src/features/dashboard/utils/dashboardAgenda.ts`, `apps/web/src/features/groups/ui/GroupDetailsUI.tsx`, `apps/web/src/features/groups/utils/groupTurnCalculator.ts`
- **Status:** **Implemented & Active**

---

## 6. Invitations & Circle Onboarding (`FR-INV-*`)

### FR-INV-001: Join Group via 12-Character Invite Code
- **Actor:** Authenticated User
- **Trigger:** Submits `JoinGroupModal` on `/group` or `/dashboard`, or sends `POST /groups/memberships`.
- **Verified Behavior:** Looks up `Group` by `inviteCode` (`404` if missing), locks `Group` `FOR UPDATE`, executes `addMemberToGroupInTx`: verifies unstarted (`409`), blocks non-participating organizer (`403`), rejects duplicate membership (`409`), rejects full group (`memberships.length >= maxMembers`, `409`), enforces user's active joined group limit (`< 3`, `409`), assigns slot (`requestedPosition` if `FREECHOOSING` and valid/vacant, else lowest vacant slot `1..maxMembers`), creates `Membership`, logs/broadcasts `ROTATED` activity (`Joined the group at Slot #<position>`), and redirects UI to `/group/[groupId]`.
- **Exact Validation / Business Rules:**
  - `inviteCode`: trimmed string of exact length `12`.
  - `position`: optional positive integer.
  - `GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser = 3` (counts active non-completed memberships).
  - Note: `JoinGroupModal` UI only captures `inviteCode`; slot selection for `FREECHOOSING` groups occurs in `TurnActionPanel` after joining.
- **Code Reference:** `packages/shared-schemas/src/groups/join-group.schema.ts`, `apps/api/src/modules/groups/services/groups-members.service.ts` (`joinGroup`, `addMemberToGroupInTx`), `apps/web/src/features/groups/components/modals/JoinGroupModal.tsx`, `apps/web/src/features/groups/hooks/useInviteCode.ts`
- **Status:** **Implemented & Active**

### FR-INV-002: Send Direct Email Invitation
- **Actor:** Organizer
- **Trigger:** Submits email in `OrganizerInviteSection` or sends `POST /invites`.
- **Verified Behavior:** Resolves invitee by registered email (`404` if user does not exist), blocks self-invite (`400`), verifies caller owns the group (`404` if not), blocks started (`409`) or full (`409`) groups, blocks existing members (`409`), blocks duplicate `PENDING` or `ACCEPTED` invites (`409`). If a prior `DECLINED` or `CANCELLED` invite exists for `(groupId, inviteeId)`, updates it back to `PENDING`; otherwise creates a new `Invite` row. Creates and pushes a `SYSTEM` notification to the invitee.
- **Exact Validation / Business Rules:**
  - `groupId`: valid UUID; `email`: trimmed lowercased valid email.
  - `@@unique([groupId, inviteeId])` enforced at database level.
- **Code Reference:** `packages/shared-schemas/src/users/invite-user.schema.ts` (`createInviteSchema`), `apps/api/src/modules/invites/invites.controller.ts` (`createInvite`), `apps/api/src/modules/invites/invites.service.ts` (`createInvite`), `apps/web/src/features/invite/components/OrganizerInviteSection.tsx`
- **Status:** **Implemented & Active**

### FR-INV-003: View Pending Received Invitations
- **Actor:** Authenticated User (Invitee)
- **Trigger:** Navigates to `/invites` or sends `GET /invites`.
- **Verified Behavior:** Fetches up to `50` `Invite` rows where `inviteeId === userId` and `status === InviteStatus.PENDING`, ordered by `createdAt DESC`, including group summary (`id`, `name`, `contributionAmount`, `billingCycle`) and organizer (`id`, `name`).
- **Exact Validation / Business Rules:**
  - Guarded by `JwtAuthGuard`; scoped strictly to `inviteeId = currentUser`.
- **Code Reference:** `apps/api/src/modules/invites/invites.controller.ts` (`findUserPendingInvites`), `apps/api/src/modules/invites/invites.repository.ts` (`findUserPendingInvites`), `apps/web/src/features/invite/components/InvitesSection.tsx`
- **Status:** **Implemented & Active**

### FR-INV-004: Accept Pending Direct Invitation
- **Actor:** Authenticated User (Invitee)
- **Trigger:** Clicks `Accept` on `InviteCard` or sends `PATCH /invites/:id/accept`.
- **Verified Behavior:** Inside a transaction, fetches invite (`404` if missing or `inviteeId !== userId`), verifies `status === PENDING` (`409`), calls `addMemberToGroupInTx(tx, invite.groupId, userId)` first (locking `User` then `Group`, enforcing started/full/3-active-group limits and assigning lowest free slot), then runs CAS `acceptPendingInvite` (`where: { id, inviteeId, status: PENDING }` -> `ACCEPTED`, rolling back the tx if `count !== 1`), and broadcasts `ROTATED` activity.
- **Exact Validation / Business Rules:**
  - Atomic CAS `updateMany` prevents concurrent double-acceptance races.
  - Note: Backend `acceptInvite` takes no request body `position` (unused invite schemas were removed).
- **Code Reference:** `apps/api/src/modules/invites/invites.controller.ts` (`acceptInvite`), `apps/api/src/modules/invites/invites.service.ts` (`acceptInvite`), `apps/api/src/modules/invites/invites.repository.ts` (`acceptPendingInvite`)
- **Status:** **Implemented & Active**

### FR-INV-005: Decline Pending Direct Invitation
- **Actor:** Authenticated User (Invitee)
- **Trigger:** Clicks `Decline` on `InviteCard` or sends `PATCH /invites/:id/decline`.
- **Verified Behavior:** Atomically updates `Invite` (`where: { id, inviteeId, status: PENDING }`) to `DECLINED`. If `count !== 1`, checks existence/ownership (`404` if missing or wrong invitee, `409` if no longer `PENDING`).
- **Exact Validation / Business Rules:**
  - Declined invites may be re-invited later by the organizer (`FR-INV-002`).
- **Code Reference:** `apps/api/src/modules/invites/invites.controller.ts` (`declineInvite`), `apps/api/src/modules/invites/invites.service.ts` (`declineInvite`)
- **Status:** **Implemented & Active**

### FR-INV-006: Manual Organizer Cancellation of Pending Invites
- **Actor:** Organizer
- **Trigger:** Organizer wishes to revoke a `PENDING` invite before acceptance.
- **Verified Behavior:** `InviteStatus.CANCELLED` exists in Prisma schema and `invite-user.schema.ts`, and is set automatically when removing a member (`FR-GRP-009`), but no endpoint (`DELETE`/`PATCH` invite) or UI button exists to cancel a `PENDING` invite directly.
- **Exact Validation / Business Rules:**
  - Not exposed on `InvitesController` or `OrganizerInviteSection`.
- **Code Reference:** `apps/api/prisma/schema.prisma` (`InviteStatus`), `apps/api/src/modules/invites/invites.controller.ts`, `apps/api/src/modules/groups/services/groups-members.service.ts`
- **Status:** **Not Implemented / Out of Scope**

---

## 7. Contributions, Penalties & Verification (`FR-PAY-*`)

### FR-PAY-001: Member Contribution Submission (Stage 1: Payment Submitted)
- **Actor:** Participating Member
- **Trigger:** Submits `PaymentSubmissionModal` or sends `POST /payments`.
- **Verified Behavior:** Validates strict payload via `submitPaymentSchema`. Verifies `Round` (`404`), `Group` (`404`), cycle started (`409`), `round.status === PENDING` (`409`), round equals `selectCurrentCollectionRound` (`409` — only active collection round open), `paymentMethod` is in `group.allowedPaymentMethods` (`400`), and caller has `Membership` (`403`). Within a transaction, blocks if existing payment is `VERIFIED` (`409`) or `PENDING` (`409`), computes penalty and one-time organizer fee (`FR-PAY-003`), inserts (or updates `REJECTED`) `Payment` record as `PENDING`, creates/broadcasts `PAYMENT` activity, and sends `PAYMENT` notification to `organizerId`.
- **Exact Validation / Business Rules:**
  - `submitPaymentSchema` is `.strict()`: `roundId` (UUID), `paymentMethod` (`E_WALLET | BANK_TRANSFER | CASH`), `referenceNumber` (optional/empty or `<= 100` chars), `proofUrl` (`optionalProofSchema`: S3 key `groups/{userId}/payment-proof/{uuid}.{ext}`). Unknown fields return `400 Bad Request`.
  - For `E_WALLET` and `BANK_TRANSFER`, `validateDigitalTransferProof` requires `referenceNumber.trim().length >= 3` and non-empty `proofUrl`.
  - For `CASH`, `referenceNumber` and `proofUrl` are optional.
  - UI `useReceiptImageUpload` validates file MIME (`image/jpeg`, `image/png`, `image/webp`), strips EXIF via `<canvas>` into a `Blob` `<= 5MB`, and uploads to S3 on submit (`POST /payments` uses uniform `100kb` JSON body limit).
- **Code Reference:** `packages/shared-schemas/src/groups/payment.schema.ts`, `packages/shared-schemas/src/common/payment-proof.validation.ts`, `apps/api/src/modules/payments/payments.controller.ts` (`submitPayment`), `apps/api/src/modules/payments/services/payments-submission.service.ts` (`submitPayment`), `apps/web/src/features/payments/components/modals/PaymentSubmissionModal.tsx`
- **Status:** **Implemented & Active**

### FR-PAY-002: Participating Organizer Self-Attested Contribution
- **Actor:** Participating Organizer (`userId === group.organizerId` with `Membership`)
- **Trigger:** Submits contribution via `PaymentSubmissionModal` / `POST /payments`.
- **Verified Behavior:** When `userId === group.organizerId`, `submitPayment` immediately marks the `Payment` record as `PaymentStatus.VERIFIED` with `PaymentVerificationSource.ORGANIZER_SELF_ATTESTED` and `verifiedAt = now`, logs/broadcasts `ActivityType.PAYMENT_VERIFIED` (`"...declared their organizer contribution..."`), skips sending a self-notification, and returns `"Organizer contribution recorded as self-attested"`. `verifyPayment` and `rejectPayment` explicitly reject organizer payments (`409 Conflict`).
- **Exact Validation / Business Rules:**
  - Organizer never owes `organizerFeeAmount` (`!isOrganizerPayment` check).
  - Self-attestation still enforces active round, allowed channel, and digital proof/reference validation.
- **Code Reference:** `apps/api/src/modules/payments/services/payments-submission.service.ts` (`submitPayment`, `getPendingPaymentForOrganizer`), `apps/web/src/features/groups/components/details/showcase/TurnDetailPanel.tsx`
- **Status:** **Implemented & Active**

### FR-PAY-003: Automated Late Penalty & One-Time Organizer Fee Calculation
- **Actor:** System (Backend Calculation & Frontend Breakdown Preview)
- **Trigger:** Computing `Payment` breakdown in `usePaymentSubmissionForm` and persisting in `PaymentsSubmissionService.submitPayment`.
- **Verified Behavior:** Computes authoritative `penaltyAmount`, `organizerFeeAmount`, and `totalAmount` on the server at submission time:
  - `effectiveDeadline`: UTC `23:59:59.999Z` on `targetDate`'s UTC calendar date plus `max(0, gracePeriodDays)` days (capped at `min(now, existingPayment.createdAt)` on resubmission).
  - `daysOverdue = now <= effectiveDeadline ? 0 : Math.ceil((now - effectiveDeadline) / 86,400,000ms)`
  - `penaltyAmount = (daysOverdue <= 0 || latePenaltyRate <= 0 || baseAmount <= 0) ? 0 : Math.round(daysOverdue * (baseAmount * (latePenaltyRate / 100)))`
  - `organizerFeeAmount`: applied (`group.organizerFeeAmount`) if `!isOrganizerPayment && group.organizerFeeAmount > 0 && !priorVerifiedOrganizerFeePayment`.
  - `totalAmount = baseAmount + penaltyAmount + organizerFeeAmount` (also enforced by PostgreSQL CHECK constraint `"Payment_totalAmount_check"`).
- **Exact Validation / Business Rules:**
  - `gracePeriodDays`: `0..7` days; `latePenaltyAmount`: `0..10` (% per day); `organizerFeeAmount`: `0..1,000` PHP.
- **Code Reference:** `packages/shared-schemas/src/common/penalty-calculator.ts`, `apps/api/src/modules/payments/utils/paymentCalculator.ts`, `apps/api/src/modules/payments/services/payments-submission.service.ts`, `apps/api/prisma/migrations/20261214000000_harden_indexes_and_constraints/migration.sql`, `apps/web/src/features/payments/hooks/usePaymentSubmissionForm.ts`
- **Status:** **Implemented & Active**

### FR-PAY-004: Organizer Pending Verification Queue
- **Actor:** Organizer
- **Trigger:** Views `IncomingPaymentsVerificationSection` on `/group/[groupId]` or sends `GET /payments?groupId=`.
- **Verified Behavior:** If `groupId` query param (optional UUID) is provided, validates group exists and `group.organizerId === userId` (`403 Forbidden` otherwise) and returns up to `100` `PENDING` payments for that group ordered by `createdAt ASC`. If `groupId` is omitted, returns up to `100` `PENDING` payments across all groups owned by `userId`.
- **Exact Validation / Business Rules:**
  - Non-members attempting `?groupId=<id>` receive `404 Not Found` (`getGroupAccessSummary`); non-organizer members receive `403 Only the organizer can view pending verification queue`.
- **Code Reference:** `apps/api/src/modules/payments/payments.controller.ts` (`getPendingPayments`), `apps/api/src/modules/payments/services/payments-schedule.service.ts`, `apps/api/src/modules/payments/payments.repository.ts`, `apps/web/src/features/payments/components/IncomingPaymentsVerificationSection.tsx`
- **Status:** **Implemented & Active**

### FR-PAY-005: Payment Proof Verification (Stage 2: Payment Verified)
- **Actor:** Organizer
- **Trigger:** Clicks `Approve Payment` in `ReceiptImagePreviewModal` or sends `PATCH /payments/:paymentId/verification`.
- **Verified Behavior:** Validates `paymentId` UUID, verifies `payment` exists (`404`), `payment.group.organizerId === userId` (`403`), `payment.userId !== userId` (`409`), and `payment.status === PENDING` (`409`). Atomically transitions `PENDING` -> `VERIFIED` via `updateMany`, sets `verificationSource = ORGANIZER_APPROVED` and `verifiedAt = now`, creates/broadcasts `PAYMENT_VERIFIED` activity, and sends `PAYMENT` notification to the member.
- **Exact Validation / Business Rules:**
  - Concurrent duplicate verification returns `409 Conflict` (`result.count !== 1`).
- **Code Reference:** `apps/api/src/modules/payments/payments.controller.ts` (`verifyPayment`), `apps/api/src/modules/payments/services/payments-submission.service.ts` (`verifyPayment`), `apps/web/src/features/payments/components/modals/ReceiptImagePreviewModal.tsx`
- **Status:** **Implemented & Active**

### FR-PAY-006: Payment Proof Rejection & In-Place Member Resubmission
- **Actor:** Organizer (rejects) -> Participating Member (resubmits)
- **Trigger:** Organizer submits `PaymentRejectionReasonModal` (`PATCH /payments/:paymentId/rejection`); Member clicks `Re-submit Contribution` (`POST /payments`).
- **Verified Behavior:** Rejection validates `rejectPaymentSchema` (`.strict()`), verifies organizer authority and `PENDING` status, atomically transitions `PENDING` -> `REJECTED` with `rejectionReason` and optional `rejectionProofUrl`, logs/broadcasts `PAYMENT_REJECTED` activity, and notifies member. When member resubmits for that `(groupId, roundId, userId)` row, `submitPayment` updates the existing `Payment` record in place (`@@unique([groupId, roundId, userId])`), clears `rejectionReason = null` and `rejectionProofUrl = null`, recalculates amounts using `Math.min(now.getTime(), existingPayment.createdAt.getTime())` so penalties do not increase after the original submission, and resets status to `PENDING`.
- **Exact Validation / Business Rules:**
  - `rejectionReason`: trimmed string `5..300` chars.
  - `rejectionProofUrl`: optional `optionalProofSchema`.
  - Route `PATCH /payments/:paymentId/rejection` uses uniform `100kb` JSON limit and validates optional S3 `rejectionProofUrl` before `$transaction`.
- **Code Reference:** `packages/shared-schemas/src/groups/payment.schema.ts`, `apps/api/src/modules/payments/services/payments-submission.service.ts` (`rejectPayment`, `submitPayment`), `apps/web/src/features/payments/components/modals/PaymentRejectionReasonModal.tsx`, `apps/web/src/features/groups/components/details/showcase/actions/SubmitContributionAction.tsx`
- **Status:** **Implemented & Active**

### FR-PAY-007: Nearest Unpaid Contribution & Next Payout Schedule Query
- **Actor:** Authenticated User
- **Trigger:** Polled every `30s` by `useDashboardData` (`GET /payments/nearest-due`).
- **Verified Behavior:** Fetches user's started groups, filters out completed groups (`computeGroupCompletion`), and computes:
  - Nearest unpaid contribution across active groups where user has `Membership` and no `VERIFIED` payment for the earliest unverified round (`nextContributionAmount` calculated via shared `calculateContributionDue`, `nearestDueDate`, `dueGroupName`, `dueGroupId`).
  - Earliest unreceived payout round where `round.recipientId === userId` (`nextPayoutDate`, `nextPayoutAmount`, `nextPayoutGroupName`, `nextPayoutGroupId`).
  - `activeGroupsCount`: count of non-completed started groups.
- **Exact Validation / Business Rules:**
  - `nearestGroupName` / `nearestGroupId` aliases were removed.
- **Code Reference:** `apps/api/src/modules/payments/payments.controller.ts` (`getNearestUnpaidContribution`), `apps/api/src/modules/payments/services/payments-schedule.service.ts`, `apps/web/src/features/dashboard/hooks/useDashboardData.ts`
- **Status:** **Implemented & Active**

### FR-PAY-008: Presigned S3 Proof & Avatar Upload Infrastructure
- **Actor:** Authenticated User (Member / Organizer)
- **Trigger:** Submitting avatar or proof forms via `uploadImageToS3.ts` -> `POST /uploads/presign` -> direct S3 `PUT` -> save endpoint.
- **Verified Behavior:** `UploadsController` (`POST /uploads/presign`, `JwtAuthGuard`, `RateLimitGuard`, `'upload-write'` `30/15m`) verifies caller permission, mints key `{resources}/{userId}/{category}/{unique_uuid}.{file_extension}`, and returns a `300s` presigned `PUT` URL from `S3Service` (`requestChecksumCalculation: 'WHEN_REQUIRED'`). Before DB writes, `UploadsService.validateUploadedImage` checks prefix ownership, S3 `HeadObject` existence/size/MIME, and 12-byte range magic bytes (deleting invalid objects on S3). Read endpoints sign keys (`300s` TTL) after peer redaction; replaced/removed keys are deleted post-commit.
- **Exact Validation / Business Rules:**
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`; max bytes: `2 MB` (`avatar`), `5 MB` (`payment-proof`, `rejection-proof`, `disbursement-proof`).
  - Client `<canvas>` re-encoding strips EXIF metadata before `PUT`; API enforces uniform `100kb` JSON body limit.
- **Code Reference:** `packages/shared-schemas/src/uploads/upload.schema.ts`, `apps/api/src/infrastructure/s3/s3.service.ts`, `apps/api/src/modules/uploads/`, `apps/web/src/shared/utils/uploadImageToS3.ts`
- **Status:** **Implemented & Active**

---

## 8. Payout Disbursement & Confirmation (`FR-OUT-*`)

### FR-OUT-001: Organizer Payout Disbursement (Stage 3: Payout Recorded)
- **Actor:** Organizer
- **Trigger:** Submits `DisbursePayoutModal` or sends `POST /payments/disbursements`.
- **Verified Behavior:** Validates strict payload via `disbursePayoutSchema`. Verifies `Round` (`404`), `Group` (`404`), `group.organizerId === userId` (`403`), cycle started (`409`), `round.status === PENDING` (`409`), `currentRound.id === round.id` (`409` — strict round order), recipient `Membership` exists (`404`), and `paymentMethod` is allowed (`400`). Inside a transaction, verifies EVERY group member has a `VERIFIED` payment for `round.id` (`400` if any unpaid/pending/rejected), atomically transitions `PENDING` -> `DISBURSED` with `disbursedAt`, `disbursementReferenceNumber`, `disbursementProofUrl`, logs/broadcasts `PAYOUT_DISBURSED` activity (`poolTotal = contributionAmount * activeMemberCount`), and sends `PAYOUT` notification to beneficiary (unless beneficiary is the organizer).
- **Exact Validation / Business Rules:**
  - `disbursePayoutSchema` (`.strict()`): `roundId` (UUID), `paymentMethod` (`E_WALLET | BANK_TRANSFER | CASH`), `referenceNumber`, `proofUrl`.
  - `E_WALLET` & `BANK_TRANSFER` require `referenceNumber` (`>= 3` chars) and `proofUrl` (`optionalProofSchema`); `CASH` allows empty reference/proof.
  - Route `POST /payments/disbursements` uses uniform `100kb` JSON limit and validates S3 `proofUrl` before `$transaction`.
- **Code Reference:** `packages/shared-schemas/src/groups/payout.schema.ts` (`disbursePayoutSchema`), `apps/api/src/modules/payments/payments.controller.ts` (`disbursePayout`), `apps/api/src/modules/payments/services/payments-payout.service.ts` (`disbursePayout`), `apps/web/src/features/payments/components/modals/DisbursePayoutModal.tsx`
- **Status:** **Implemented & Active**

### FR-OUT-002: Beneficiary Payout Confirmation & Organizer Self-Confirmation (Stage 4: Payout Confirmed)
- **Actor:** Scheduled Turn Beneficiary (Member or Participating Organizer)
- **Trigger:** Submits `ConfirmPayoutReceiptModal` or sends `POST /payments/receipts`.
- **Verified Behavior:** Validates strict payload via `confirmPayoutReceiptSchema`. Verifies `Round` (`404`), `Group` (`404`), cycle started (`409`), caller has `Membership` (`403`), `round.recipientId === userId` (`403`), and `round.status === DISBURSED` (`409` if `PENDING` or already `RECEIVED`). Inside a transaction, atomically transitions `DISBURSED` -> `RECEIVED` (`receivedAt`, `receiptNotes`), creates/broadcasts `PAYOUT_RECEIVED` activity (transparently stating `"self-confirmed receipt"` when `group.organizerId === userId`), checks `findRoundsWithVerifiedPaymentCounts` + `selectCurrentCollectionRound`:
  - If next round exists: notifies other members (`PAYOUT` notification) that the next turn is open.
  - If no next round exists and `computeGroupCompletion` returns `isComplete`: emits `CYCLE_CLOSED` activity and `ANNOUNCEMENT` completion notifications to all members + organizer.
  - Notifies organizer of receipt if beneficiary != organizer.
- **Exact Validation / Business Rules:**
  - `confirmPayoutReceiptSchema` (`.strict()`): `roundId` (UUID), `notes` (optional string `<= 200` chars).
- **Code Reference:** `packages/shared-schemas/src/groups/payout.schema.ts` (`confirmPayoutReceiptSchema`), `apps/api/src/modules/payments/payments.controller.ts` (`confirmPayoutReceipt`), `apps/api/src/modules/payments/services/payments-payout.service.ts` (`confirmPayoutReceipt`), `apps/web/src/features/payments/components/modals/ConfirmPayoutReceiptModal.tsx`
- **Status:** **Implemented & Active**

### FR-OUT-003: Non-Custodial 0% Platform Cut Execution
- **Actor:** Member, Organizer, Beneficiary
- **Trigger:** All off-platform contribution transfers and pooled lump-sum payouts across Stages 1–4.
- **Verified Behavior:** Siklo never holds, collects, escrows, or transfers funds and charges `0%` platform commission on payout pools. All money moves directly between participants outside Siklo via GCash, Maya, bank transfer, or cash; Siklo stores only receipts, references, timestamps, and verification/confirmation states. Any non-participating organizer fee is disclosed upfront before joining and included once on members' first contribution.
- **Exact Validation / Business Rules:**
  - No custodial payment gateway, wallet balance, or automated payout rail exists in the codebase.
- **Code Reference:** `apps/web/src/shared/constants/financial-workflow.constants.ts` (`FINANCIAL_LIFECYCLE_STAGES`, `NON_CUSTODIAL_BOUNDARY`), `apps/web/src/features/policy/constants/terms.constants.ts`
- **Status:** **Intentional Manual Process**

### FR-OUT-004: Advance Payout Request
- **Actor:** Participating Member
- **Trigger:** Requesting an early/advance payout out of turn order.
- **Verified Behavior:** Not implemented (no schema, endpoint, service, or UI exists). `disbursePayout` strictly enforces sequential turn order via `selectCurrentCollectionRound`.
- **Status:** **Not Implemented / Out of Scope**

---

## 9. Group Activity Feed & Announcements (`FR-ACT-*`)

### FR-ACT-001: Group Activity Feed Retrieval
- **Actor:** Group Organizer or Member
- **Trigger:** Opens a started group `/group/[groupId]` (`GroupActivityLogs`) or sends `GET /groups/:groupId/activities`.
- **Verified Behavior:** Verifies caller is `organizerId` or has a `Membership` (`403 Forbidden`), returns up to `50` newest `Activity` rows for `groupId` ordered by `createdAt DESC` with actor `{ id, name }`. Frontend merges API activities with derived group-create and join events (`buildDerivedEvents`) and displays real-time connection badge (`Live Sync` or `Completed Archive`). New `Activity.description` writes omit `referenceNumber`, `rejectionReason`, `disbursementReferenceNumber`, and `receiptNotes` (`GAP-001`, fixed `2026-12-20`, uncommitted).
- **Exact Validation / Business Rules:**
  - `groupId` must be a valid UUID (`ParseUUIDPipe`).
- **Code Reference:** `apps/api/src/modules/activity/activity.controller.ts`, `apps/api/src/modules/activity/activity.service.ts`, `apps/api/src/modules/activity/activity.repository.ts`, `apps/web/src/features/groups/components/details/GroupActivityLogs.tsx`
- **Status:** **Implemented & Active**

### FR-ACT-002: Transaction-Safe Activity Recording & WebSocket Broadcast
- **Actor:** System (invoked by `GroupsCoreService`, `GroupsMembersService`, `GroupsTurnsService`, `InvitesService`, `PaymentsSubmissionService`, `PaymentsPayoutService`)
- **Trigger:** Group creation, membership join/removal, slot selection, cycle start/closure, payment submission/verification/rejection, payout disbursement/confirmation, and announcements.
- **Verified Behavior:** Persists `Activity` inside the caller's Prisma transaction (`tx`) and broadcasts `activity.created` to Socket.IO room `<groupId>` only after transaction commit (`broadcastActivity`), preventing phantom events on rollback. When called without `tx` (e.g., `sendAnnouncement`), `createActivity` broadcasts immediately.
- **Exact Validation / Business Rules:**
  - Actively emitted `ActivityType` values: `PAYMENT`, `PAYMENT_VERIFIED`, `PAYMENT_REJECTED`, `PAYOUT_DISBURSED`, `PAYOUT_RECEIVED`, `CYCLE_STARTED`, `CYCLE_CLOSED`, `ROTATED`, `ANNOUNCEMENT`.
  - Reserved enum values `PAYMENT_OVERDUE` and `PENALTY_APPLIED` remain in Prisma schema only (dead UI branches removed; no backend emitter — `Not Implemented / Out of Scope`).
- **Code Reference:** `apps/api/src/modules/activity/activity.service.ts`, `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/api/src/modules/websocket/websocket.service.ts`, `apps/web/src/features/groups/hooks/useGroupSocket.ts`, `apps/web/src/features/groups/constants/activity.constants.ts`
- **Status:** **Implemented & Active**

### FR-ACT-003: Organizer Group Announcements
- **Actor:** Organizer
- **Trigger:** Submits `GroupAnnouncementDialog` or sends `POST /groups/:id/announcements`.
- **Verified Behavior:** Verifies group exists (`404`), caller is `organizerId` (`403 Forbidden`), and group is not completed (`computeGroupCompletion(group).isComplete` -> `409 Conflict`). Persists `Activity` with `activityType: 'ANNOUNCEMENT'` and broadcasts `activity.created` to the `<groupId>` WebSocket room. Does NOT create `Notification` records.
- **Exact Validation / Business Rules:**
  - `sendAnnouncementSchema`: trimmed `message` string `1..1000` chars (rejects whitespace-only messages on API and UI).
- **Code Reference:** `packages/shared-schemas/src/groups/update-group.schema.ts`, `apps/api/src/modules/groups/groups.controller.ts` (`sendAnnouncement`), `apps/api/src/modules/groups/services/groups-turns.service.ts` (`sendAnnouncement`), `apps/web/src/features/groups/components/details/GroupAnnouncementDialog.tsx`
- **Status:** **Implemented & Active**

---

## 10. Real-Time & In-App Notifications (`FR-NOTIF-*`)

### FR-NOTIF-001: Retrieve User Notifications
- **Actor:** Authenticated User
- **Trigger:** Loads protected workspace (`DashboardSidebar` / `DashboardMobileHeader` unread count) or opens `NotificationSheet`, sending `GET /notifications`.
- **Verified Behavior:** Fetches up to `50` newest `Notification` rows for `userId` ordered by `createdAt DESC`. Frontend maps items into categories (`PAYMENT`, `PAYOUT`, `ANNOUNCEMENT`, `SYSTEM`), supports filtering (`ALL`, `UNREAD`, `PAYMENT`, `ANNOUNCEMENT`), displays unread badge (`99+` cap in mobile header), shows 4 items initially with Load More toggle, and links invite notifications (`SYSTEM` containing `"invited to join"`) to `/invites` (`"View Invite"`) and other items to `/group/<groupId>`.
- **Exact Validation / Business Rules:**
  - Guarded by `JwtAuthGuard`; scoped to current `userId`.
- **Code Reference:** `apps/api/src/modules/notifications/notifications.controller.ts`, `apps/api/src/modules/notifications/notifications.repository.ts`, `apps/web/src/features/notifications/components/NotificationSheet.tsx`, `apps/web/src/features/notifications/hooks/useNotifications.ts`, `apps/web/src/features/notifications/utils/notification.mapper.ts`
- **Status:** **Implemented & Active**

### FR-NOTIF-002: Real-Time Notification Push & Cache Sync
- **Actor:** System -> Authenticated User
- **Trigger:** Direct invite created, cycle started, payment submitted/verified/rejected, payout disbursed/confirmed, next turn opened, or cycle completed.
- **Verified Behavior:** `NotificationsService` persists single (`createNotification`) or batch (`createNotificationsMany` via `createManyAndReturn`) records and pushes `notification.created` to Socket.IO room `user_<userId>`. Client `useNotificationSocket` prepends/deduplicates the item in `["notifications"]` cache and invalidates `["notifications"]`, `["pending-invites"]`, `["groups"]`, `["group-activities", groupId]`, `["pending-payments"]`, and `["nearest-due"]`.
- **Exact Validation / Business Rules:**
  - Socket connection enforces `FRONTEND_URL` origin, JWT cookie, and `sessionVersion`, and auto-joins `user_<userId>` on connect.
- **Code Reference:** `apps/api/src/modules/notifications/notifications.service.ts`, `apps/api/src/modules/websocket/websocket.gateway.ts`, `apps/api/src/modules/websocket/websocket.service.ts`, `apps/web/src/features/notifications/hooks/useNotificationSocket.ts`
- **Status:** **Implemented & Active**

### FR-NOTIF-003: Mark Single Notification Read
- **Actor:** Authenticated User
- **Trigger:** Clicks an unread notification in `NotificationSheet` or sends `PATCH /notifications/:notificationId/read-status`.
- **Verified Behavior:** Updates `isRead = true` where `id === notificationId && userId === currentUserId`. Throws `404 NotFoundException` if `count === 0` (missing or belongs to another user).
- **Exact Validation / Business Rules:**
  - `notificationId` validated via `ParseUUIDPipe`.
- **Code Reference:** `apps/api/src/modules/notifications/notifications.controller.ts` (`markNotificationRead`), `apps/api/src/modules/notifications/notifications.service.ts`
- **Status:** **Implemented & Active**

### FR-NOTIF-004: Mark All Notifications Read
- **Actor:** Authenticated User
- **Trigger:** Clicks `Mark all read` in `NotificationSheet` or sends `PATCH /notifications/read-status`.
- **Verified Behavior:** Updates all `Notification` rows for `userId` where `isRead === false` to `isRead = true`.
- **Exact Validation / Business Rules:**
  - Guarded by `JwtAuthGuard`; scoped to `userId`.
- **Code Reference:** `apps/api/src/modules/notifications/notifications.controller.ts` (`markAllNotificationsRead`), `apps/api/src/modules/notifications/notifications.repository.ts`
- **Status:** **Implemented & Active**

### FR-NOTIF-005: Scheduled Payment Reminder Notifications
- **Actor:** System (Scheduled Background Job)
- **Trigger:** Upcoming or overdue contribution due dates.
- **Verified Behavior:** `NotificationType.REMINDER` is defined in Prisma schema and `shared-schemas` only (dead UI branches removed from `notification.mapper.ts`), and no cron/worker or backend service emits `REMINDER` notifications.
- **Exact Validation / Business Rules:**
  - No scheduler exists in `apps/api`.
- **Code Reference:** `apps/api/prisma/schema.prisma` (`NotificationType`), `packages/shared-schemas/src/enums/notification-type.ts`, `apps/web/src/features/notifications/utils/notification.mapper.ts`
- **Status:** **Not Implemented / Out of Scope**

---

## 11. Siklo AI Copilot (`FR-AI-*`)

### FR-AI-001: Premium-Gated AI Chat Assistant
- **Actor:** Authenticated User (`SubscriptionPlan.PREMIUM` required)
- **Trigger:** Submits a prompt or starter prompt on `/chat` or sends `POST /chat`.
- **Verified Behavior:** Requires `JwtAuthGuard`, checks `User.subscriptionPlan === SubscriptionPlan.PREMIUM` (`403` **before** consuming quota), consumes `aiChat` rate limit (see [Security Architecture](../architecture/security.md#61-redis-backed-rate-limiting-with-in-memory-fallback)), converts messages, and calls `generateText` (`stopWhen: isStepCount(5)`, `maxOutputTokens: 1024`, `AbortSignal.timeout(25_000)`) with `SIKLO_SYSTEM_PROMPT`. Uses `@ai-sdk/google` (`gemini-2.0-flash`) in production and lazy-imported `ollama-ai-provider-v2` (`qwen3:4b`, `devDependency`) in non-production. Upstream `429` maps to `TooManyRequestsException(60)`; other errors map to `503`. Non-Premium users see `ChatPaywallView`.
- **Exact Validation / Business Rules:**
  - `chatRequestSchema` (`.strict()`, centralized in `@siklo/shared-schemas`): `messages` array `1..30` items, `role` in `['user', 'assistant']`, `parts` array `1..20` items with `{ type: 'text', text: string(1..2000) }`.
  - Frontend caps history sent at last `30` messages (`MAX_HISTORY_MESSAGES`).
- **Code Reference:** `apps/api/src/modules/ai/ai.controller.ts`, `apps/api/src/modules/ai/ai.service.ts`, `packages/shared-schemas/src/ai/chat-message.schema.ts`, `apps/api/src/commons/context/ai.context.ts`, `apps/web/src/features/chat/ui/ChatUI.tsx`, `apps/web/src/features/chat/components/ChatPaywallView.tsx`, `apps/web/src/features/chat/components/ChatWorkspace.tsx`, `apps/web/src/features/chat/hooks/useChatUI.ts`
- **Status:** **Backend-Enforced / UI Coming Soon** (backend chat + tool calling **Implemented & Active** for `PREMIUM`; billing/tier upgrade **Not Implemented / Out of Scope**)

### FR-AI-002: Non-Mutating Guided Group Drafting Tool (`prepareGroupCreation`)
- **Actor:** `PREMIUM` User -> `AiService` -> `AiToolRegistry`
- **Trigger:** AI model invokes `prepareGroupCreation` tool during `POST /chat`.
- **Verified Behavior:** Validates AI-extracted group parameters against `createGroupSchema` (`@siklo/shared-schemas`) and returns `{ action: 'CREATE_GROUP', requiresConfirmation: true, payload: params }` without writing to the database. `ChatWorkspace` saves the draft via `groupDraftStorage.ts` (`sessionStorage`) and links to `/group/create`, where `useCreateGroupController.ts` hydrates fields (including `isOrganizerParticipating` & `organizerFeeAmount`).
- **Code Reference:** `apps/api/src/modules/groups/ai/create-group.tool.ts`, `apps/api/src/modules/ai/registry/ai-tools.registry.ts`, `apps/web/src/features/chat/components/ChatWorkspace.tsx`, `apps/web/src/features/groups/utils/groupDraftStorage.ts`
- **Status:** **Implemented & Active**

---

## 12. Public Marketing, Simulator, Help & Reports (`FR-MKT-*`)

### FR-MKT-001: Public Landing Page & Navigation
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/`.
- **Verified Behavior:** Renders public landing sections (`HeroSection`, `RotationSystemSection`, `PaluwaganComparisonSection`, `PaluwaganFinalCtaSection`) with `Navbar` (dropdowns for About and How it works) and `Footer` links.
- **Exact Validation / Business Rules:**
  - No authentication required.
- **Code Reference:** `apps/web/src/app/page.tsx`, `apps/web/src/shared/constants/nav.constants.ts`, `apps/web/src/shared/components/footer/footer.constants.ts`, `apps/web/src/features/hero/constants/hero.constants.tsx`
- **Status:** **Implemented & Active**

### FR-MKT-002: About, Transparency Pillars & Paluwagan Glossary
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/about`.
- **Verified Behavior:** Displays overview, core pillars, trust/0% platform cut disclosures, plain-language Paluwagan glossary (`Cycle`, `Turn / Round`, `Payout Pool`, `Billing Cycle`, `Beneficiary`, `Organizer`), and safety standards.
- **Exact Validation / Business Rules:**
  - Static informational content.
- **Code Reference:** `apps/web/src/app/about/page.tsx`, `apps/web/src/features/about/constants/about.constants.ts`
- **Status:** **Implemented & Active**

### FR-MKT-003: Features Showcase & Category Filtering
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/features`.
- **Verified Behavior:** Renders `12` core platform feature cards filterable by category (`rotation`, `transparency`, `collaboration`, `customization`).
- **Exact Validation / Business Rules:**
  - Client-side category filter.
- **Code Reference:** `apps/web/src/app/features/page.tsx`, `apps/web/src/features/features/constants/features.constants.ts`
- **Status:** **Implemented & Active**

### FR-MKT-004: How It Works & Interactive Paluwagan Simulator
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/how-it-works`.
- **Verified Behavior:** Presents Organizer & Member 3-step workflows, 3 turn scheme descriptions, best practices, and an interactive client-side `PaluwaganSimulator` allowing users to configure contribution amount (`₱500`, `₱1,000`, `₱2,000`, `₱5,000`), member count (`3..6`), and scheme (`draw-lots` or `seniority`) and step through simulated turns tracking net balances.
- **Exact Validation / Business Rules:**
  - Simulator runs purely in React state (`usePaluwaganSimulator`) with sample names and makes no API requests.
- **Code Reference:** `apps/web/src/app/how-it-works/page.tsx`, `apps/web/src/features/howitworks/hooks/usePaluwaganSimulator.ts`, `apps/web/src/features/howitworks/constants/simulator.constants.ts`
- **Status:** **Implemented & Active**

### FR-MKT-005: Pricing Plans & Comparison Matrix
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/pricing`.
- **Verified Behavior:** Displays Monthly/Yearly billing toggle (`PricingBillingToggle`), plan cards for `Starter` (`FREE`, `₱0`, `Active Now` -> `/signup`), `Pro` (`₱99/mo` or `₱79/mo` yearly, `Coming Soon`), and `Premium` (`₱199/mo` or `₱159/mo` yearly, `Coming Soon`), feature comparison matrix, and pricing FAQs sourced from `SUBSCRIPTION_PLAN_CATALOG` & `GROUP_RULE_LIMITS`.
- **Exact Validation / Business Rules:**
  - `PRO` and `PREMIUM` buttons are non-transactional (`Coming Soon`); no checkout or payment integration exists.
- **Code Reference:** `apps/web/src/app/pricing/page.tsx`, `apps/web/src/features/pricing/constants/pricing.constants.ts`, `apps/web/src/features/pricing/components/PricingView.tsx`
- **Status:** **Implemented & Active** (informational display); paid checkout **Not Implemented / Out of Scope**

### FR-MKT-006: Privacy Policy & Terms of Service
- **Actor:** Guest or Authenticated User
- **Trigger:** Visits `/policy?tab=privacy` or `/policy?tab=terms`.
- **Verified Behavior:** Displays Privacy Policy (6 sections) and Terms of Service (6 sections including non-custodial financial disclaimer and Philippine governing law) with interactive tab switching and table-of-contents anchors.
- **Exact Validation / Business Rules:**
  - Defaults to `privacy` tab if `tab` query parameter is absent/invalid.
- **Code Reference:** `apps/web/src/app/policy/page.tsx`, `apps/web/src/features/policy/constants/policy.constants.ts`, `apps/web/src/features/policy/constants/terms.constants.ts`
- **Status:** **Implemented & Active**

### FR-MKT-007: Public Help Center & Authenticated Support Assistance
- **Actor:** Guest (`/help`) or Authenticated User (`/assistance`)
- **Trigger:** Visits `/help` or `/assistance`.
- **Verified Behavior:** Provides searchable FAQ accordion across `4` categories (`Getting Started`, `Group Management`, `Payouts & Contributions`, `Security & Accounts`), direct email link to `support@siklo.ph` (`Monday to Saturday, 8:00 AM to 8:00 PM PST`), and security warning never to share MPIN/OTP/passwords. `/assistance` additionally pre-fills context with the signed-in user's registered email (`HelpDirectContactCard`).
- **Exact Validation / Business Rules:**
  - Support contact is email-only (`mailto:support@siklo.ph`).
- **Code Reference:** `apps/web/src/app/help/page.tsx`, `apps/web/src/app/(protected)/assistance/page.tsx`, `apps/web/src/features/help-support/constants/help.constants.ts`, `apps/web/src/features/support/ui/DashboardSupportAssistance.tsx`
- **Status:** **Implemented & Active**

### FR-MKT-008: Exportable Cycle Reports
- **Actor:** Organizer (`PRO` / `PREMIUM`)
- **Trigger:** Planned export of cycle contribution/payout ledgers.
- **Verified Behavior:** Listed as `isPlanned: true` (`PLANNED`) for `PRO` and `PREMIUM` in `pricing.constants.ts`, but no CSV/PDF export endpoint or UI download feature exists.
- **Exact Validation / Business Rules:**
  - Not implemented in backend or frontend.
- **Code Reference:** `apps/web/src/features/pricing/constants/pricing.constants.ts`
- **Status:** **Not Implemented / Out of Scope**
