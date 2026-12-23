# Siklo — User Flows & Route Inventory

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/web/src/app/**`, `apps/web/src/features/**`, `apps/web/src/shared/constants/**`, `apps/web/src/shared/lib/axios.ts`, `apps/web/src/shared/utils/isProtectedRoutePath.ts`, `packages/shared-schemas/src/**`, `apps/api/prisma/schema.prisma`, `apps/api/src/modules/**` |
| **Related Docs** | [Design System](./design-system.md), [PRD](../product/prd.md), [MVP Scope](../product/mvp-scope.md), [Functional Requirements](../requirements/functional-requirements.md), [Acceptance Criteria](../requirements/acceptance-criteria.md), [REST API & WebSocket Contract](../architecture/api-design.md), [Known Issues & Gaps](../project-management/known-issues.md) |

---

## 1. Maturity Legend & Domain Terminology

All capabilities documented in this flow reference use the verified project maturity labels:

| Maturity Label | Meaning in Live Codebase |
| --- | --- |
| **Implemented & Active** | Live end-to-end across Next.js routes/UI, `@siklo/shared-schemas`, NestJS API, and PostgreSQL/Prisma. |
| **Backend-Enforced / UI Coming Soon** | Enforced by backend API/DB rules (`SubscriptionPlan` limits, `PREMIUM` gate on `/chat`), while upgrade/checkout UI is marked `"Coming Soon"`. |
| **Intentional Manual Process** | Deliberate human/off-platform flow by product design (4-stage non-custodial money transfers with 0% platform cuts; account recovery via `support@siklo.ph`). |
| **Scaffolded / Stubbed** | Code artifacts or schemas exist (`uploads` module, `S3Service`, unused shared Zod schemas) without active HTTP routes or UI wiring. |
| **Not Implemented / Out of Scope** | Referenced in Prisma/enum types or UI copy without active routes/flows (e.g., manual `InviteStatus.CANCELLED` organizer management, automated password reset links). |

Canonical terminology matches `apps/api/prisma/schema.prisma`: `User`, `Group`, `Membership`, `Round`, `Payment`, `Invite`, `Activity`, `Notification`, `Organizer`, `Member`, `Beneficiary`, `Cycle`, `BillingCycle`, `PayoutSequence`, `PaymentMethodType`, `PaymentStatus`, `PaymentVerificationSource`, `RoundStatus`, `InviteStatus`, `SubscriptionPlan`.

---

## 2. Complete Route Inventory & Layout Guard Behavior

### 2.1 Public Routes (`apps/web/src/app/**`)

All public routes render inside `RootLayout` (`apps/web/src/app/layout.tsx`) with `TanstackQueryProvider`, `ThemeProvider`, `MotionProvider`, `RouteProgressBar`, `RouteTransition scope="root"`, and `Toaster`, and wrap page content in `<Navbar />` + `<main>` + `<Footer />`.

> **Verified Auth Behavior on Public Routes:** Neither `Navbar`, `GetStartedButton`, `/signin`, `/signup`, nor `/forgot-password` checks active session state or redirects already-authenticated users to `/dashboard`. `Navbar` always displays `"Get Started"` linking to `/signin`, and `Footer` links exclusively to public routes (`FOOTER_SECTIONS`).

| Route | App Router File | Feature Entry Component | Purpose & Hash / Query Variants | Maturity |
| --- | --- | --- | --- | --- |
| `/` | `apps/web/src/app/page.tsx` | `HeroSection`, `RotationSystemSection`, `PaluwaganComparisonSection`, `PaluwaganFinalCtaSection` | Landing page with interactive `FloatingTrackerVisualizer`, `CycleTurnShowcase`, comparison cards, and CTAs to `/signin` & `/how-it-works`. | **Implemented & Active** |
| `/about` | `apps/web/src/app/about/page.tsx` | `AboutUI` | Platform overview (`#overview`), core pillars (`#core-pillars`), Paluwagan glossary (`#terms-guide`), transparency cards (`#transparency`), 4-stage lifecycle (`#financial-workflow`), and safety standards (`#safety-standards`). | **Implemented & Active** |
| `/features` | `apps/web/src/app/features/page.tsx` | `FeaturesSection` | Filterable feature catalog (`all`, `rotation`, `transparency`, `collaboration`, `customization`) with flagship cards and CTA to `/signin`. | **Implemented & Active** |
| `/how-it-works` | `apps/web/src/app/how-it-works/page.tsx` | `HowItWorksUI` | Organizer & Member 3-step guides (`#how-it-works-steps`), 4-stage non-custodial financial lifecycle (`#financial-workflow`), client-side `PaluwaganSimulator` (`#cycle-calculator`), and best practices (`#best-practices`). | **Implemented & Active** |
| `/pricing` | `apps/web/src/app/pricing/page.tsx` | `PricingView` | Monthly/Yearly interval toggle, `Starter` (`FREE`, `"Active Now"` -> `/signup`), `Pro` & `Premium` (`"Coming Soon"` disabled CTA), comparison table, and pricing FAQs (`SUBSCRIPTION_PLAN_CATALOG`). | **Implemented & Active** (Free) / **Backend-Enforced / UI Coming Soon** (`PRO`/`PREMIUM`) |
| `/policy` | `apps/web/src/app/policy/page.tsx` | `PolicySection` (wrapped in `<Suspense>`) | Privacy Policy & Terms of Service reader with `?tab=privacy` / `?tab=terms`, sticky Table of Contents, and share link copy. | **Implemented & Active** |
| `/help` | `apps/web/src/app/help/page.tsx` | `HelpSection` | Public Help & Support Center with category pills, live FAQ search, accordion, `HelpDirectContactCard` (`support@siklo.ph`), and contact sidebar. | **Implemented & Active** |
| `/signin` | `apps/web/src/app/signin/page.tsx` | `SigninCard` / `SigninForm` | Email + password login (`POST /auth/signin`), link to `/forgot-password`, link to `/signup`. | **Implemented & Active** |
| `/signup` | `apps/web/src/app/signup/page.tsx` | `SignupCard` / `SignupFormInputs` | User registration (`POST /users`) with full name, email, 11-digit contact number, password + confirm password, link to `/signin`. | **Implemented & Active** |
| `/forgot-password` | `apps/web/src/app/forgot-password/page.tsx` | `ForgotPasswordCard` / `ForgotPasswordForm` | Manual account recovery disclosure directing users to email `support@siklo.ph` from their registered address (`mailto:` button) + back link to `/signin`. | **Intentional Manual Process** |

### 2.2 Protected Workspace Routes (`apps/web/src/app/(protected)/**`)

All 8 routes inside `apps/web/src/app/(protected)/` share `(protected)/layout.tsx`:
1. **Session Verification (`useAuthGuard`):** Calls `useGetCurrentName()` (`GET /users/me`, TanStack Query `queryKey: ["current-name"]`).
2. **Pending State:** Renders full-screen `<Loader text="Loading workspace..." />`.
3. **Unauthorized (`401`) State:** `useAuthGuard` executes `router.replace("/signin")` and returns `null`. Additionally, the global Axios response interceptor in `apps/web/src/shared/lib/axios.ts` watches all API responses when `isProtectedRoutePath(window.location.pathname)` is `true` (prefixes: `/dashboard`, `/group`, `/invites`, `/assistance`, `/chat`, `/settings` in `navigation-motion.constants.ts`) and triggers `window.location.replace("/signin")` on any `401` unless `requestUrl.includes("/users/me/password")` (so wrong current-password submissions show inline/toast errors rather than kicking the user out).
4. **Network / Non-401 Error Fallback:** If `isError && !isAuthenticated` (and not `401`), `(protected)/layout.tsx` renders an error recovery card (`"Unable to verify your session"`) with a `"Retry"` button calling `refetch()`.
5. **Authenticated Shell (`DashboardClientLayout`):** Wraps workspace in single shared `SocketProvider` (`useNotificationSocket()`), `SidebarProvider`, `<DashboardMobileHeader />` (`< md`), fixed `<DashboardSidebar />` (`>= md`), `<RouteTransition scope="workspace">`, and `<NotificationSheet />`.

| Route | App Router File | Feature Entry Component | Primary Purpose | Maturity |
| --- | --- | --- | --- | --- |
| `/dashboard` | `apps/web/src/app/(protected)/dashboard/page.tsx` | `DashboardUI` | Multi-group overview: onboarding card (if 0 groups), action-required alerts, organizer command center, payout/contribution/pool cards, rotation agenda, filtered cycle cards, cashflow summary, and recent activity. | **Implemented & Active** |
| `/group` | `apps/web/src/app/(protected)/group/page.tsx` | `GroupListUI` | Filterable list (`ALL`, `ACTIVE`, `PENDING`, `COMPLETED`) of owned & joined `Group` cards with `JoinGroupModal` and link to `/group/create`. | **Implemented & Active** |
| `/group/create` | `apps/web/src/app/(protected)/group/create/page.tsx` | `CreateGroupUI` | 3-step group creation wizard (`CreateGroupFormFields`) with sticky real-time `CreateGroupPreview`. | **Implemented & Active** |
| `/group/[groupId]` | `apps/web/src/app/(protected)/group/[groupId]/page.tsx` | `GroupDetailsUI` | Circle detail workspace: hero actions, completion landmark, cycle progress banner, digital payout notice, interactive `GroupTurnShowcase` (`TurnQueue` + `TurnDetailPanel` + `TurnActionPanel`), organizer verification queue, stats grid, rounds summary/progress, preparation guide / live Socket.IO activity log, and group rules/organizer controls. | **Implemented & Active** |
| `/invites` | `apps/web/src/app/(protected)/invites/page.tsx` | `InvitesSection` | Pending direct `Invite` inbox where invitees accept or decline invitations. | **Implemented & Active** (Accept/Decline) |
| `/assistance` | `apps/web/src/app/(protected)/assistance/page.tsx` | `DashboardSupportAssistance` | In-app Help & Support workspace with `"Common Concerns"` FAQ filter/search and `"Contact Support"` channels (`support@siklo.ph` + user email verification hint). | **Implemented & Active** |
| `/chat` | `apps/web/src/app/(protected)/chat/page.tsx` | `ChatUI` (`ChatPaywallView` / `ChatWorkspace`) | `Siklo Copilot` conversational AI assistant (`POST /chat`) with starter prompts and `sessionStorage` group-draft handoff to `/group/create`; displays upgrade gate for non-`PREMIUM` users. | **Backend-Enforced / UI Coming Soon** |
| `/settings` | `apps/web/src/app/(protected)/settings/page.tsx` | `SettingsUI` | Tabbed account workspace (`?tab=profile \| security \| payments`) for profile + cropped avatar updates, password changes, and GCash/Maya/Bank payout account configuration. | **Implemented & Active** |

---

## 3. Primary User Journeys

### 3.1 Onboarding & Authentication (`/signup`, `/signin`, `/forgot-password`, Sign Out)

**Verified Implementation Notes:**
- **Sign Up (`useSignup.ts`):** Validates against `signupSchema` (shared `signupBaseSchema` + client `confirmPassword` match; `contactNumber` enforces `/^09\d{9}$/`). `POST /users` (`100kb` JSON limit, no `avatarUrl`) sets the HttpOnly `access_token` cookie immediately, clears TanStack Query cache (`queryClient.clear()`), resets the form, shows a success toast, and navigates to `/dashboard` after `1000ms`.
- **Sign In (`useSignin.ts`):** Validates against `signInSchema`. `POST /auth/signin` sets `access_token`, clears TanStack Query cache (`queryClient.clear()`), resets form, shows toast, and navigates to `/dashboard` after `1200ms`.
- **Forgot Password (`ForgotPasswordForm.tsx`):** Intentionally manual support recovery — renders `support@siklo.ph` instructions and a `mailto:support@siklo.ph?subject=Siklo%20Account%20Recovery%20Request` link (**Intentional Manual Process**).
- **Sign Out (`DashboardSidebar.tsx`, `SignOutModal.tsx`, `useSignOut.ts`):** Clicking `"Sign out"` opens `SignOutModal`; confirming calls `POST /auth/signout` (treats `401` as already signed out); in the browser, `onSuccess` calls `await queryClient.cancelQueries()` and immediately runs `window.location.replace("/")` (`queryClient.clear()` runs only on the non-`window` fallback branch).

```mermaid
flowchart TD
    Guest["Guest Visitor"] --> Landing["Public Routes: / , /about , /features , /how-it-works , /pricing , /help , /policy"]
    Landing -->|"Click Get Started / Sign In"| Signin["/signin (SigninForm)"]
    Landing -->|"Click Start Free on /pricing"| Signup["/signup (SignupFormInputs)"]

    Signup -->|"Validates signupSchema -> POST /users"| SignupResp{"API 201 + access_token cookie?"}
    SignupResp -->|"409/429/400"| SignupErr["toast.error + inline FormFieldError + useErrorShake"]
    SignupResp -->|"201 Created"| RedirectDash1["1000ms delay -> /dashboard"]

    Signin -->|"Validates signInSchema -> POST /auth/signin"| SigninResp{"API 200 + access_token cookie?"}
    SigninResp -->|"401/429"| SigninErr["toast.error (Failed to sign in)"]
    SigninResp -->|"200 OK"| RedirectDash2["1200ms delay -> /dashboard"]

    Signin -->|"Click Forgot password?"| Forgot["/forgot-password (Manual Recovery)"]
    Forgot -->|"Click mailto:"| EmailSupport["Email support@siklo.ph manually"]

    RedirectDash1 --> Protected["(protected)/layout.tsx -> useAuthGuard (GET /users/me)"]
    RedirectDash2 --> Protected
    Protected -->|"200 OK"| Workspace["DashboardClientLayout"]
    Protected -->|"401 Unauthorized"| Signin
    Protected -->|"Network / 5xx Error"| RetryCard["Session Error Card -> Retry refetch()"]

    Workspace -->|"Click Sign out -> SignOutModal confirm"| SignOut["POST /auth/signout -> cancelQueries + replace('/')"]
```

---

### 3.2 Dashboard & Workspace Navigation (`DashboardClientLayout`, `/dashboard`)

**Verified Implementation Notes:**
- **Desktop (`>= md` / 768px):** Fixed `w-64` `DashboardSidebar` with 3 sections (`MAIN_NAV_ITEMS`: Dashboard `/dashboard`, Groups `/group`, Invites `/invites`; `CUSTOMER_SERVICE_NAV_ITEMS`: Assistance `/assistance`, Chat with Siklo `/chat` with `PREMIUM` badge; `SYSTEM_NAV_ITEMS` rendered under `"Preferences"`: Notifications button opening `NotificationSheet` with `SidebarUnreadBadge`, Settings `/settings`), segmented `ThemeToggle`, `SidebarUserProfile` card linking to `/settings` (shows `SubscriptionPlan` label), and `Sign out` button.
- **Mobile (`< md` / 768px):** Sticky `DashboardMobileHeader` (`h-[61px]`) with hamburger menu opening left `SidebarMobileDrawer` (`SidebarContext.isCollapsed`), notification bell with unread count badge opening right `NotificationSheet`, and avatar linking to `/settings`. Note: `SidebarContext` state (`isCollapsed`) only toggles `SidebarMobileDrawer`; desktop sidebar width is always fixed at `w-64`.
- **Dashboard Content Branches (`DashboardUI` + `useDashboardData`):**
  1. Loading -> `DashboardSkeleton`.
  2. `groups.length === 0` -> `DashboardWelcomeBanner` + 3-column `DashboardOnboardingCard`: (1) `JoinGroupModal`, (2) `CreateGroupButton` -> `/group/create`, (3) `"Add Digital Payout"` (`Ready` seal if `hasUsablePaymentAccount` else `Optional`) -> `/settings?tab=payments`.
  3. `groups.length > 0` -> `ActionRequiredBanner` (`CONFIRM_PAYOUT` or `PAYMENT_DUE` overdue alerts derived in `dashboardAgenda.ts`), `OrganizerActionCenter` (`VERIFY_PAYMENTS`, `DISBURSE_PAYOUT`, `START_CYCLE` tasks for owned groups), 3 KPI cards (`NextPayoutCard`, `ActiveGroupsCard`, `TotalSavingsCard`), `RotationAgendaList`, `ActiveCycleSection` (`ALL`/`ACTIVE`/`PENDING` filter showing up to 4 `CycleCard`s), `SavingsFlowCard`, and `DashboardActivityFeed` (up to 4 items).

```mermaid
flowchart TD
    Enter["Enter (protected) Route"] --> SocketInit["useNotificationSocket() connects WS & invalidates caches"]
    SocketInit --> Layout{"Viewport Width >= 768px (md)?"}
    Layout -->|"Yes (Desktop)"| DesktopNav["Fixed w-64 DashboardSidebar + Workspace"]
    Layout -->|"No (Mobile)"| MobileNav["Sticky DashboardMobileHeader -> Left SidebarMobileDrawer"]

    DesktopNav --> OpenNotif["Click Notifications -> Right NotificationSheet"]
    MobileNav --> OpenNotif
    DesktopNav --> NavClick["Navigate: /dashboard | /group | /invites | /assistance | /chat | /settings"]
    MobileNav --> NavClick

    NavClick -->|"/dashboard"| DashLoad{"useDashboardData loading?"}
    DashLoad -->|"Yes"| DashSkel["DashboardSkeleton"]
    DashLoad -->|"No"| HasGroups{"groups.length > 0?"}
    HasGroups -->|"No (New Saver)"| Onboard["DashboardOnboardingCard (Join / Create / Optional Settings)"]
    HasGroups -->|"Yes"| PopDash["Alerts + OrganizerActionCenter + KPI Cards + RotationAgenda + CycleCards + Cashflow + ActivityFeed"]
```

---

### 3.3 Group Creation, Pre-Start Configuration & Lifecycle Controls (`/group/create`, `/group`, `/group/[groupId]`)

**Verified Implementation Notes:**
- **Cash-First Defaults (`useCreateGroupController.ts`):** When `user` loads, `getDefaultAllowedPaymentMethods(user.paymentAccounts)` enables `CASH` automatically, plus `E_WALLET` and/or `BANK_TRANSFER` if configured in `User.paymentAccounts`, and builds `paymentDetails` via `buildOrganizerPaymentDetails`.
- **Digital Channel Gating (`GroupPaymentMethodSelector.tsx`):** `E_WALLET` and `BANK_TRANSFER` buttons are locked (`cursor-not-allowed`, `"Optional: add in Settings"`) unless `hasPaymentAccountForMethod` passes, with a direct link to `/settings?tab=payments`. Backend `GroupsCoreService.createGroup` re-enforces this (`403 Forbidden`) plus `SUBSCRIPTION_PLAN_LIMITS` (`FREE`: 1 active owned group, max 10 members; `PRO`: 5 / 25; `PREMIUM`: unlimited / 50).
- **3-Step Wizard (`CreateGroupFormFields.tsx`):**
  - Step 1 (`Basics & Capacity`): triggers `["name", "contributionAmount", "maxMembers"]` on step advance (contribution ₱50–₱10,000, quick chips ₱500/1,000/2,000/5,000, `maxMembers` 3–50); `cycleDuration` (`1–10`), `gracePeriodDays` (`0–7`), and `latePenaltyAmount` (`0–10%/day`) clamp inline via `getBoundedInteger` and validate with Zod on submit.
  - Step 2 (`Schedule & Sequence`): validates `payoutSequence` (`MANUAL` / `RANDOM` / `FREECHOOSING`) and `billingCycle` (`DAILY` / `WEEKLY` / `BIMONTHLY` / `MONTHLY` / `QUARTERLY`) via shared `BillingCycleSelector.tsx`.
  - Step 3 (`Rules & Payment`): `OrganizerParticipationSelector` toggles `isOrganizerParticipating`:
    - `true` (`Participating Saver`): Organizer takes Slot #1 (counts toward `maxActiveJoinedGroupsPerUser: 3`), `organizerFeeAmount` resets to `0` (`OrganizerFeeField` hidden).
    - `false` (`Manager Only`): Organizer is excluded from memberships/payouts (exempt from `3`-group joined cap) and `OrganizerFeeField` expands requiring `organizerFeeAmount` (`₱1`–`₱1,000`).
- **Pre-Start Edits & Deletion (`/group/[groupId]`):** Before `startDate` is set, the `Organizer` can open `EditGroupModal` (`PATCH /groups/:id`), remove non-organizer members (`DELETE /groups/:id/members/:memberUserId`), or delete the group (`DeleteGroupDialog` -> `DELETE /groups/:id`, only when no other members remain joined — matching backend `deleteGroup`). Once `memberships.length >= 3`, `"Start Cycle"` (`POST /groups/:id/cycles` via `GroupsCycleService`) locks rules, clears `inviteCode` (`null`), cancels leftover `PENDING` invites, assigns/shuffles/compacts slot positions `1..memberships.length`, creates all `Round` records, and broadcasts `CYCLE_STARTED` + member notifications.

```mermaid
flowchart TD
    Start["/group/create"] --> Init["useCreateGroupController: default CASH + configured digital accounts"]
    Init --> Step1["Step 1: Basics & Capacity (name, amount, maxMembers, cycles, grace, penalty)"]
    Step1 -->|"Continue -> trigger Step 1 fields"| Step1Valid{"Valid?"}
    Step1Valid -->|"No"| Step1Err["toast.error + FormFieldError"]
    Step1Valid -->|"Yes"| Step2["Step 2: Schedule & Sequence (MANUAL | RANDOM | FREECHOOSING + BillingCycle)"]

    Step2 -->|"Continue -> trigger Step 2 fields"| Step2Valid{"Valid?"}
    Step2Valid -->|"No"| Step2Err["toast.error"]
    Step2Valid -->|"Yes"| Step3["Step 3: Organizer Role & Allowed Payment Channels"]

    Step3 --> Role{"Organizer Role?"}
    Role -->|"Participating Saver"| Part["isOrganizerParticipating=true, fee=0, auto-joins Slot #1"]
    Role -->|"Manager Only"| NonPart["isOrganizerParticipating=false, required one-time fee P1-P1000"]

    Part --> Channels["Select CASH and/or configured E_WALLET / BANK_TRANSFER"]
    NonPart --> Channels
    Channels -->|"Unconfigured digital channel?"| SettingsLink["Locked button -> Link to /settings?tab=payments"]
    Channels -->|"Submit -> POST /groups"| CreateAPI{"API Plan & Validation Check"}
    CreateAPI -->|"403 Plan Limit / 409 Name Taken"| CreateErr["toast.error"]
    CreateAPI -->|"201 Created"| GroupList["Redirect -> /group"]

    GroupList -->|"Open unstarted group"| PreStart["/group/[groupId] (Pre-Start)"]
    PreStart -->|"Organizer edits"| EditModal["EditGroupModal -> PATCH /groups/:id"]
    PreStart -->|"Organizer only (<=1 member)"| DeleteBtn["DeleteGroupDialog -> DELETE /groups/:id -> /group"]
    PreStart -->|"memberships >= 3 -> Start Cycle"| StartCycle["POST /groups/:id/cycles -> Rounds generated, inviteCode=null"]
```

---

### 3.4 Joining Circles, Direct Invites & Slot Selection (`JoinGroupModal`, `/invites`, `/group/[groupId]`)

**Verified Implementation Notes:**
- **Invite Code Join (`JoinGroupModal` + `useInviteCode.ts`):** Available on `DashboardOnboardingCard`, `DashboardWelcomeBanner`, `EmptyGroupState`, and `GroupListUI`. Submits 12-character `inviteCode` (`joinGroupBodySchema`) to `POST /groups/memberships` with `position: undefined` (server assigns first free slot `1..maxMembers`), invalidates `["groups"]` and `["nearest-due"]`, and routes to `/group/${res.groupId}`.
- **Direct Email Invites (`OrganizerInviteSection` + `/invites`):**
  - Pre-start, the `Organizer` enters an email in `OrganizerInviteSection` (`POST /invites`). Form inputs are disabled if `membershipsCount >= maxMembers` (`isMembersFull`).
  - Invited users receive a real-time `"Group Invitation"` notification (`SYSTEM`) whose CTA links directly to `/invites` (`"View Invite"` in `notification.mapper.ts`). On `InvitesSection`, each `InviteCard` offers **Decline** (`PATCH /invites/:id/decline`) or **Accept Invite** (`PATCH /invites/:id/accept`, auto-assigning first open slot and joining the group).
  - **Known Deferred Scope:** `InviteStatus.CANCELLED` is used internally on `removeMember` and `startGroupCycle`; manual sent-invite tracking and cancellation endpoints remain **Not Implemented / Out of Scope**.
- **Free-Choice Slot Selection (`TurnQueue` + `TurnActionPanel`):** When an unstarted `Group` uses `payoutSequence === "FREECHOOSING"`, selecting any empty slot in `TurnQueue` shows `"Select Slot #N"` in `TurnActionPanel` (hidden for non-participating organizers) calling `PATCH /groups/:id/members/me/slot`.

```mermaid
flowchart TD
    subgraph JoinCode ["Path A: 12-Char Invite Code"]
        JC1["Click Join Group -> JoinGroupModal"] --> JC2["Enter 12-char inviteCode -> POST /groups/memberships"]
        JC2 --> JC3{"Valid & not started & < maxMembers & user < 3 active groups?"}
        JC3 -->|"Error 400/403/404/409"| JCErr["toast.error"]
        JC3 -->|"201 Joined (first free slot)"| JCRoute["Redirect -> /group/[groupId]"]
    end

    subgraph DirectInvite ["Path B: Direct Email Invite"]
        DI1["Organizer on /group/[groupId] enters email"] --> DI2["POST /invites -> Invite (PENDING) + SYSTEM Notification"]
        DI2 --> DI3["Invitee opens /invites (InvitesSection)"]
        DI3 -->|"Decline"| DIDec["PATCH /invites/:id/decline -> Invite (DECLINED)"]
        DI3 -->|"Accept"| DIAcc["PATCH /invites/:id/accept -> Membership created (first free slot)"]
    end

    JCRoute --> SlotCheck{"payoutSequence == FREECHOOSING & !hasStarted?"}
    DIAcc -->|"Navigate to group"| SlotCheck
    SlotCheck -->|"No (MANUAL / RANDOM)"| WaitStart["TurnActionWaitingState: Awaiting organizer to start cycle"]
    SlotCheck -->|"Yes"| PickSlot["Click vacant slot in TurnQueue -> Select Slot #N"]
    PickSlot -->|"PATCH /groups/:id/members/me/slot"| SlotMoved["Membership position updated + Activity ROTATED"]
```

---

### 3.5 4-Stage Non-Custodial Payment & Payout Lifecycle (`/group/[groupId]`)

Ground truth per `FINANCIAL_LIFECYCLE_STAGES` (`apps/web/src/shared/constants/financial-workflow.constants.ts`), `PaymentsSubmissionService`, `PaymentsPayoutService`, `GroupHero`, `GroupTurnShowcase`, `IncomingPaymentsVerificationSection`, and payment modals:

- **Non-Custodial Boundary:** Money always moves **outside Siklo** (GCash, Maya, Bank Transfer, or Cash). Siklo charges **0% platform cuts** and tracks only proofs, statuses, verifications, disbursements, and confirmations.
- **Stage 1 (`Payment Submitted` -> `PENDING` or `VERIFIED` if organizer self-attested):**
  - Triggered from `GroupHeroActions` (`"Pay Contribution (Turn #N)"`) or `SubmitContributionAction` (`"Pay Contribution"` / `"Re-submit Contribution"`).
  - `PaymentSubmissionModal` computes `PaymentSummaryBreakdown` (`baseAmount` + `lateFee` if past `targetDueDate + gracePeriodDays` + one-time `organizerFeeAmount` on a non-organizer member's first verified contribution).
  - Selecting `E_WALLET` or `BANK_TRANSFER` displays `PaymentAccountDetailsCopyBox` and requires `referenceNumber` (>= 3 chars) + `proofUrl` image (JPEG/PNG/WebP <= 5 MB converted to base64 data URI). Selecting `CASH` hides reference requirement and allows optional receipt photo (`validateDigitalTransferProof`).
  - **Self-Attestation:** When a participating `Organizer` submits their own turn contribution (`userId === group.organizerId`), `PaymentsSubmissionService` immediately records `status = VERIFIED` and `verificationSource = ORGANIZER_SELF_ATTESTED` (`"Turn #N Contribution Self-Declared"` in UI).
- **Stage 2 (`Payment Verified` / `Rejected` & Resubmission):**
  - Organizer reviews pending proofs in `IncomingPaymentsVerificationSection` -> `ReceiptImagePreviewModal`.
  - **Approve:** `PATCH /payments/:paymentId/verification` sets `status = VERIFIED`, `verificationSource = ORGANIZER_APPROVED`.
  - **Reject:** `PaymentRejectionReasonModal` requires `rejectionReason` (5–300 chars) + optional `rejectionProofUrl` -> `PATCH /payments/:paymentId/rejection` sets `status = REJECTED`. Member sees rejection alert in `TurnPaymentStatusPanel` / `SubmitContributionAction`, views reason in `MemberPaymentHistoryModal`, and re-submits via `PaymentSubmissionModal` (updates existing `Payment` row back to `PENDING`).
- **Stage 3 (`Payout Recorded` -> `RoundStatus.DISBURSED`):**
  - Once all `memberships.length` participants have `VERIFIED` payments for the active `(cycleNumber, roundNumber)`, `TurnActionPanel` unlocks `DisbursePayoutAction` for the `Organizer` (and shows `"All contributions collected. Awaiting payout release."` to non-organizers).
  - `DisbursePayoutModal` displays `PayoutRecipientAccounts` (plus warning if digital-only group and beneficiary has not added matching digital account in Settings). Digital channels require `referenceNumber` (>= 3 chars) + `proofUrl`; `CASH` makes both optional. `POST /payments/disbursements` marks `Round.status = DISBURSED`.
- **Stage 4 (`Payout Confirmed` -> `RoundStatus.RECEIVED`):**
  - Only the active `Round.recipientId` (`Beneficiary`) sees `"Confirm Payout Received"` (or `"Self-Confirm Organizer Payout"` when the participating `Organizer` is the beneficiary) in `TurnActionPanel`, alongside an `ActionRequiredBanner` on `/dashboard`.
  - `ConfirmPayoutReceiptModal` allows optional `notes` (<= 200 chars) and calls `POST /payments/receipts` -> `Round.status = RECEIVED`.
  - Sealing the turn automatically advances `currentTurn` / `currentCycle` or, after the final `(cycleDuration, maxMembers)` round (and organizer fees settled), marks `isCycleDone = true` and displays `GroupCompletedLandmark` (`Archived Ledger`).

```mermaid
flowchart TD
    ActiveTurn["Active Round Open (RoundStatus.PENDING)"] --> ActorCheck{"Who is submitting contribution?"}

    ActorCheck -->|"Member"| MemberPay["PaymentSubmissionModal (POST /payments)"]
    ActorCheck -->|"Participating Organizer"| OrgSelfPay["PaymentSubmissionModal (POST /payments)"]
    OrgSelfPay -->|"Self-Attested Immediately"| Verified["PaymentStatus.VERIFIED (ORGANIZER_SELF_ATTESTED)"]

    MemberPay -->|"Off-platform transfer + optional/required proof"| PendingVerify["Stage 1: Payment Submitted (PENDING)"]
    PendingVerify --> OrgReview["Organizer opens IncomingPaymentsVerificationSection -> ReceiptImagePreviewModal"]

    OrgReview -->|"Approve (PATCH /payments/:id/verification)"| VerifiedMember["Stage 2: Payment Verified (ORGANIZER_APPROVED)"]
    OrgReview -->|"Reject (PaymentRejectionReasonModal -> PATCH /payments/:id/rejection)"| Rejected["PaymentStatus.REJECTED + rejectionReason"]
    Rejected -->|"Member views reason in MemberPaymentHistoryModal & clicks Re-submit"| MemberPay

    Verified --> AllPaid{"All active members VERIFIED for Round?"}
    VerifiedMember --> AllPaid
    AllPaid -->|"No"| ActiveTurn
    AllPaid -->|"Yes"| DisburseUnlock["Organizer sees DisbursePayoutAction -> DisbursePayoutModal"]

    DisburseUnlock -->|"Off-platform lump-sum transfer + POST /payments/disbursements"| Disbursed["Stage 3: Payout Recorded (RoundStatus.DISBURSED)"]
    Disbursed --> Beneficiary["Only Round.recipientId sees ConfirmPayoutReceiptModal (or Self-Confirm)"]
    Beneficiary -->|"POST /payments/receipts"| Confirmed["Stage 4: Payout Confirmed (RoundStatus.RECEIVED)"]

    Confirmed --> MoreRounds{"More Rounds remaining in Cycle 1..cycleDuration?"}
    MoreRounds -->|"Yes"| NextTurn["Advance to Next Turn / Cycle -> RoundStatus.PENDING"]
    MoreRounds -->|"No"| Completed["isCycleDone=true -> GroupCompletedLandmark (Archived Ledger)"]
```

---

### 3.6 Real-Time Notifications & Activity Feed (`NotificationSheet`, `GroupActivityLogs`, `GroupAnnouncementDialog`)

**Verified Implementation Notes:**
- **Global Workspace Socket (`useNotificationSocket.ts`):** Opened once inside `DashboardClientLayout` (`url.websocket`, WebSocket-only transport, `withCredentials: true`). On `notification.created`, updates `["notifications"]` cache directly and invalidates `notifications`, `pending-invites`, `groups`, `activity` (`groupId` or fallback `[ACTIVITY_QUERY_KEY]`), `pending-payments`, and `nearest-due`. Initial `connect` returns early (`hasConnectedOnceRef`); invalidation runs only on **reconnect** (without `setQueryData`).
- **Notifications Drawer (`NotificationSheet.tsx`):** Accessible from `DashboardSidebar` or `DashboardMobileHeader` bell. Supports Escape key + backdrop close, filter pills (`ALL`, `UNREAD`, `PAYMENT`, `ANNOUNCEMENT`), `"Mark all read"` (`PATCH /notifications/read-status`), per-card `"Mark as read"` (`PATCH /notifications/:notificationId/read-status`), `"Load More"` toggle (4 items initially -> all), and `"View Group"` deep link (`/group/${groupId}`).
- **Group Activity & Live Sync (`useGroupSocket.ts`, `GroupActivityLogs.tsx`):** On `/group/[groupId]`, joins Socket.IO group room (`socket.emit("join-group", groupId)`) and displays `"Live Sync"` when connected (or `"Completed Archive"` when `isCycleDone`). Merges `GET /groups/:groupId/activities` with derived membership/status milestones. While active (`hasStarted && !isCycleDone`), the `Organizer` can open `GroupAnnouncementDialog` (`POST /groups/:id/announcements`) to broadcast `ANNOUNCEMENT` entries.

```mermaid
flowchart LR
    APIEvent["Backend Event (Payment, Payout, Cycle, Invite, Announcement)"] --> WS["Socket.IO Gateway"]
    WS -->|"notification.created (User room)"| NotifHook["useNotificationSocket() updates badges & invalidates queries"]
    WS -->|"activity.created (Group room)"| GroupHook["useGroupSocket() invalidates group & activity logs"]

    NotifHook --> Drawer["User opens NotificationSheet (Bell / Sidebar)"]
    Drawer --> Filter["Filter: All | Unread | Payments | Announcements"]
    Drawer --> MarkOne["Mark Read (PATCH /notifications/:notificationId/read-status)"]
    Drawer --> MarkAll["Mark All Read (PATCH /notifications/read-status)"]
    Drawer --> DeepLink["Click View Group -> /group/[groupId] & close drawer"]

    GroupHook --> Feed["GroupActivityLogs (Live Sync / Completed Archive)"]
    Org["Organizer (Active Group)"] -->|"GroupAnnouncementDialog -> POST /groups/:id/announcements"| APIEvent
```

---

### 3.7 Account Settings (`/settings`)

**Verified Implementation Notes:**
- **URL Tab Synchronization (`SettingsUI.tsx`):** Reads `?tab=profile | security | payments` (defaults to `"profile"` for missing or unrecognized values) and calls `router.replace('/settings?tab=...')`.
- **Profile Tab (`ProfileSettings.tsx` -> `ProfileEditSheet.tsx`):** Shows `UserAvatar`, copyable `User.id`, email, contact number, and `SubscriptionPlan` quota summary (`formatPlanMemberLimit`, `formatPlanGroupLimit`, link to `/pricing`). Clicking `"Edit Profile"` opens right-sliding `ProfileEditSheet` with `AvatarUploader` (PNG/JPG/WEBP < 5MB) -> `AvatarCropModal` (`react-easy-crop` 1:1 square crop, zoom `1..3`, `400x400` JPEG (`image/jpeg`, `0.9` quality) data URL via `cropImage`) + name/email/contactNumber fields -> `PATCH /users/me/profile`.
- **Payment & Payout Tab (`PaymentSettings.tsx`):** Configures `gcashName`/`gcashNumber` (`/^09\d{9}$/`), `mayaName`/`mayaNumber` (`/^09\d{9}$/`), and `bankName`/`bankAccountNumber` (`7–15` digits). Saved sections lock read-only with `"Saved"` badge, `"Copy"` micro-button, and `"Edit"`/`"Cancel"` restore toggle. Submitting validates `paymentAccountDetailsSchema` (at least one account number required) and calls `PATCH /users/me/payment-accounts`, unlocking digital payment options on `/group/create` and `EditGroupModal`.
- **Profile Email Change Guard (`ProfileEditSheet.tsx`):** Changing `email` requires entering `currentPassword` (backend verifies password, increments `sessionVersion`, disconnects WS, and refreshes the `access_token` cookie).
- **Security Tab (`SecuritySettings.tsx`):** Validates `changePasswordSchema` (8–72 chars, new differs from current, confirmation matches) -> `PATCH /users/me/password` (increments `sessionVersion`, clears `access_token`), clears TanStack Query cache, and replaces route to `/signin`.

```mermaid
flowchart TD
    OpenSettings["/settings?tab=profile|security|payments"] --> TabCheck{"Resolve ?tab param (default: profile)"}

    TabCheck -->|"profile"| Prof["ProfileSettings (User ID copy + Plan Limits Card)"]
    Prof -->|"Click Edit Profile"| Drawer["ProfileEditSheet (Right Drawer)"]
    Drawer -->|"Upload image (<5MB JPG/PNG/WEBP)"| Crop["AvatarCropModal (1:1 Crop + Zoom 1-3x)"]
    Crop -->|"Apply cropped Data URL"| Drawer
    Drawer -->|"Save -> PATCH /users/me/profile"| ProfSaved["Invalidate current-name & groups -> Close sheet"]

    TabCheck -->|"payments"| Pay["PaymentSettings (GCash, Maya, Bank)"]
    Pay -->|"Edit / Enter digits -> Save -> PATCH /users/me/payment-accounts"| PaySaved["Invalidate queries -> Unlocks digital channels in Group setup"]

    TabCheck -->|"security"| Sec["SecuritySettings (Current / New / Confirm Password)"]
    Sec -->|"PATCH /users/me/password -> sessionVersion++"| ForceRelogin["queryClient.clear() -> toast.success -> /signin"]
```

---

### 3.8 Premium AI Assistant (`/chat`) & Support Channels (`/assistance`, `/help`)

**Verified Implementation Notes:**
- **AI Copilot (`/chat`, `ChatUI.tsx` -> `ChatPaywallView.tsx` / `ChatWorkspace.tsx` + `useChatUI.ts`):**
  - Displays `ChatSkeleton` while `useGetCurrentName()` is loading.
  - **Tier Gate (`planKey !== "PREMIUM"`):** Displays `ChatPaywallView` (`"Siklo AI Assistant (Upcoming Premium)"`) linking to `/pricing` and `/assistance` (**Backend-Enforced / UI Coming Soon**).
  - **Active Chat (`planKey === "PREMIUM"`):** Displays `ChatWorkspace` with 4 clickable `STARTER_PROMPTS`, sends up to `MAX_HISTORY_MESSAGES = 30` to `POST /chat`, renders loading indicator (`"Siklo is thinking"`), inline error alert banner on failure, and a `"Prepared Group Draft"` summary card that saves the draft via `groupDraftStorage.ts` (`sessionStorage`) and navigates to `/group/create` where `useCreateGroupController.ts` hydrates the wizard fields (including `isOrganizerParticipating` & `organizerFeeAmount`).
- **Support (`/assistance` vs `/help`):**
  - `/assistance` (`DashboardSupportAssistance.tsx`): Protected view with `"Common Concerns"` / `"Contact Support"` section pills, category tabs, search input, `HelpFaqAccordion`, `HelpDirectContactCard`, and shared `SupportContactCard`.
  - `/help` (`HelpSection.tsx`): Public view with centered search bar (`HelpToolbar`), `HelpCategorySelector` tabs, `HelpFaqAccordion`, `HelpDirectContactCard`, and shared `SupportContactCard`.

```mermaid
flowchart TD
    ChatRoute["/chat"] --> UserLoad{"User profile loading?"}
    UserLoad -->|"Yes"| ChatSkel["ChatSkeleton"]
    UserLoad -->|"No"| PlanCheck{"subscriptionPlan === PREMIUM?"}
    PlanCheck -->|"No (FREE / PRO)"| Gate["Upgrade Gate Card: Links to /pricing & /assistance"]
    PlanCheck -->|"Yes (PREMIUM)"| Copilot["Siklo Copilot (Starter Prompts + Input -> POST /chat)"]
    Copilot -->|"Tool result action == CREATE_GROUP"| DraftCard["Save draft (sessionStorage) -> Pre-fill /group/create"]
    Copilot -->|"API Error"| ChatErr["Inline Danger Error Banner"]

    HelpRoute["/help (Public) or /assistance (Protected)"] --> SupportTabs["Browse Categories / Live Search FAQs"]
    SupportTabs -->|"0 Results (/assistance)"| EmptyFAQ["EmptyCycleMotif + Reset Filters"]
    SupportTabs -->|"0 Results (/help)"| EmptyHelp["Search icon + No matching answers found (Back to Categories link above)"]
    SupportTabs -->|"Need Human Help"| MailSupport["HelpDirectContactCard -> mailto:support@siklo.ph (copyable)"]
```

---

## 4. Error, Empty & Loading States Inventory

| State Category | Component / Mechanism | Where Used | Trigger & Verified UX Behavior |
| --- | --- | --- | --- |
| **Auth Loading Gate** | `Loader` (`Loading workspace...`) | `(protected)/layout.tsx` | Full-viewport blurred overlay (`z-[99999]`) while `GET /users/me` is pending. |
| **Session Network Error** | Inline error card + `Retry` button | `(protected)/layout.tsx` | Displayed when `GET /users/me` fails with non-`401` error; clicking `Retry` invokes `refetch()`. |
| **Auth Expiry Redirect** | `useAuthGuard` & `api` interceptor | All `(protected)` routes (`axios.ts`) | `401` redirects via `router.replace("/signin")` or `window.location.replace("/signin")` (except `/users/me/password`). |
| **Page Skeletons** | `DashboardSkeleton`, `CycleCardsSkeleton`, `GroupListSkeleton`, `GroupPageLoadingState`, `ChatSkeleton`, `InvitesSection` inline cards | `/dashboard`, `/group`, `/group/[groupId]`, `/chat`, `/invites` | Shimmering `.siklo-shimmer` layout placeholders matching each page's card/grid structure. |
| **Action Pending States** | `ActionStateLabel` + `SikloSpinner` / `Loader` overlay | Forms, modals (`PaymentSubmissionModal`, `DisbursePayoutModal`, `ConfirmPayoutReceiptModal`, `PaymentRejectionReasonModal`, `DeleteGroupDialog`, `SignOutModal`) | Disables buttons, swaps button copy to loading label, and overlays full-screen `Loader` on high-stakes mutations. |
| **Empty States** | `DashboardOnboardingCard`, `EmptyGroupState`, `InvitesEmptyState`, `NotificationEmptyState`, `GroupNotFoundState`, `HelpFaqAccordion` empty box, `EmptyCycleMotif` | `/dashboard`, `/group`, `/invites`, `NotificationSheet`, `/group/[groupId]`, `/help`, `/assistance` | Uses `EmptyCycleMotif` SVG illustrations (or `/images/siklo-looking.png` in `EmptyGroupState`) plus clear next-step CTAs (`Create Group`, `Join Group`, `Reset Filters`, `Back to Groups`). |
| **Form & API Errors** | `FormFieldError` + `useErrorShake`, `PaymentErrorAlert`, `sonner` `toast.error` | Auth forms, group creation/edit, invites, payments, settings | Field-level validation triggers horizontal shake (`siklo-error-shake`, `320ms`), `role="alert"` slide-down error text, and `toast.error` via `getApiErrorMessage`. |

---

## 5. Missing UX & Product Owner Decisions

The following user-experience targets are not specified in the codebase and require owner sign-off:

- **Target Viewport & Browser Support Matrix:** `[TBD — Owner Decision Required]` *(Observed: Tailwind responsive breakpoints `sm`/`md`/`lg`/`xl` with `md` (768px) switching between mobile drawer/header and fixed `w-64` desktop sidebar; no explicit browser compatibility matrix or Playwright/visual regression test suite exists).*
- **WCAG Accessibility Compliance Target:** `[TBD — Owner Decision Required]` *(Observed: global `:focus-visible` outline, `aria-label`/`aria-live`/`aria-invalid` attributes on core inputs, dialogs, progress rings, and `useReducedMotion` support, but no automated accessibility audit or formal WCAG AA/AAA target).*
- **Auth Route Redirect Policy for Signed-In Visitors:** `[TBD — Owner Decision Required]` *(Observed: `/signin`, `/signup`, and `Navbar` `"Get Started"` CTA do not auto-redirect authenticated users to `/dashboard`).*
