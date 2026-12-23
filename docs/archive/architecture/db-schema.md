# Database Schema Reference

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/prisma/schema.prisma`, `apps/api/prisma.config.ts`, `apps/api/src/database/prisma.service.ts`, `apps/api/src/database/prisma.module.ts`, `apps/api/prisma/migrations/**`, `packages/shared-schemas/src/users/payment-accounts.schema.ts`, `packages/shared-schemas/src/common/has-usable-payment-account.ts`, `apps/api/src/modules/groups/services/groups-core.service.ts` |
| **Related Docs** | [Docs Index](../README.md), [System Architecture](./architecture.md), [System Design](./system-design.md), [API Design](./api-design.md), [Security Architecture](./security.md), [Architecture Decisions](../engineering/decisions.md), [Known Issues](../project-management/known-issues.md) |

## 1. PostgreSQL & Prisma 7 Configuration

- **Provider & Adapter:** PostgreSQL (`postgres:16-alpine` in both `docker-compose.yaml` and `docker-compose.prod.yaml`; `apps/api/prisma/migrations/migration_lock.toml` locks `provider = "postgresql"`).
- **Prisma Client Generation (`apps/api/prisma/schema.prisma`):**
  - `generator client`: `provider = "prisma-client"`, `output = "../src/generated/prisma"`, `moduleFormat = "cjs"`.
  - `datasource db`: `provider = "postgresql"`.
- **Runtime Connection (`apps/api/src/database/prisma.service.ts`):** `PrismaService` extends `PrismaClient` using `@prisma/adapter-pg` (`new PrismaPg({ connectionString, max: 20, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 })`, reading `DATABASE_URL` via `@Optional() ConfigService` with `process.env.DATABASE_URL` fallback), exposed globally via `@Global() PrismaModule` (`apps/api/src/database/prisma.module.ts`).
- **CLI & Migration Connection (`apps/api/prisma.config.ts`):** Loads `.env.production` when `NODE_ENV === 'production'` (otherwise `.env`) and sets `datasource.url` to `process.env['DIRECT_URL']` so Prisma migrations run over a direct connection rather than a pooled URL.

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
  User ||--o{ Group : "owns (GroupOwner)"
  User ||--o{ Membership : "joins"
  User ||--o{ Round : "receives (RoundRecipient)"
  User ||--o{ Payment : "submits"
  User ||--o{ Activity : "triggers"
  User ||--o{ Notification : "receives"
  User ||--o{ Invite : "sends (SentInvite)"
  User ||--o{ Invite : "receives (ReceivedInvite)"

  Group ||--o{ Membership : "contains (onDelete Cascade)"
  Group ||--o{ Round : "schedules (onDelete Cascade)"
  Group ||--o{ Payment : "records (onDelete Cascade)"
  Group ||--o{ Activity : "logs (onDelete Cascade)"
  Group ||--o{ Notification : "scopes (onDelete Cascade)"
  Group ||--o{ Invite : "issues (onDelete Cascade)"

  Round ||--o{ Payment : "collects (onDelete Cascade)"

  User {
    uuid id PK
    string email UK
    string password
    string name
    string avatarUrl "nullable"
    SubscriptionPlan subscriptionPlan "default FREE"
    string contactNumber UK
    datetime createdAt
    int sessionVersion "default 0"
    datetime termsAcceptedAt "nullable"
    datetime privacyAcceptedAt "nullable"
    string policyVersion "nullable"
    jsonb paymentAccounts "nullable"
  }

  Group {
    uuid id PK
    string name UK
    string description "nullable"
    int contributionAmount "CHECK gt 0, lte 10000"
    BillingCycle billingCycle
    PayoutSequence payoutSequence "default MANUAL"
    int cycleDuration "CHECK gte 1, lte 10"
    int maxMembers "CHECK gte 3, lte 50"
    string inviteCode UK "nullable"
    uuid organizerId FK
    boolean isOrganizerParticipating "default true"
    int organizerFeeAmount "default 0, CHECK 0..1000"
    datetime startDate "nullable"
    int gracePeriodDays "default 0, CHECK 0..7"
    int latePenaltyAmount "default 0, CHECK 0..10"
    PaymentMethodType[] allowedPaymentMethods
    string paymentDetails "nullable"
    datetime createdAt
  }

  Round {
    uuid id PK
    uuid groupId FK
    int cycleNumber "CHECK >= 1"
    int roundNumber "CHECK >= 1"
    uuid recipientId FK
    datetime targetDate
    RoundStatus status "default PENDING"
    datetime disbursedAt "nullable"
    datetime receivedAt "nullable"
    string disbursementReferenceNumber "nullable"
    string disbursementProofUrl "nullable"
    string receiptNotes "nullable"
    datetime updatedAt
  }

  Membership {
    uuid id PK
    uuid userId FK
    uuid groupId FK
    int position "CHECK gte 1"
    datetime joinedAt
  }

  Payment {
    uuid id PK
    uuid groupId FK
    uuid roundId FK
    uuid userId FK
    PaymentMethodType paymentMethod
    int baseAmount "CHECK gt 0"
    int penaltyAmount "default 0, CHECK gte 0"
    int organizerFeeAmount "default 0, CHECK gte 0"
    int totalAmount "CHECK eq sum"
    string referenceNumber "nullable"
    string proofUrl "nullable"
    PaymentStatus status "default PENDING"
    PaymentVerificationSource verificationSource "nullable"
    string rejectionReason "nullable"
    string rejectionProofUrl "nullable"
    datetime verifiedAt "nullable"
    datetime createdAt
    datetime updatedAt
  }

  Activity {
    uuid id PK
    uuid userId FK
    uuid groupId FK
    ActivityType activity
    string description
    datetime createdAt
  }

  Notification {
    uuid id PK
    uuid userId FK
    uuid groupId FK
    NotificationType notificationType
    string description
    boolean isRead "default false"
    datetime createdAt
  }

  Invite {
    uuid id PK
    uuid groupId FK
    InviteStatus status "default PENDING"
    uuid organizerId FK
    uuid inviteeId FK
    datetime createdAt
    datetime updatedAt
  }
```

## 3. Model Reference (All 8 Models)

### 3.1 `User`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `email` | `String` | No | `@unique` | Normalized lowercase email |
| `password` | `String` | No | — | `bcrypt` hash (10 rounds) |
| `name` | `String` | No | — | User display name (2–100 chars via Zod) |
| `avatarUrl` | `String?` | Yes | `NULL` | Base64 JPEG/PNG/WebP data URL (`<= 2,000,000` chars), `""`, or `null` via `safeAvatarUrlSchema` |
| `subscriptionPlan` | `SubscriptionPlan` | No | `@default(FREE)` | Active plan (`FREE`, `PRO`, `PREMIUM`) |
| `contactNumber` | `String` | No | `@unique` | 11-digit PH mobile number (`/^09\d{9}$/`) |
| `createdAt` | `DateTime` | No | `@default(now())` | Account creation timestamp |
| `sessionVersion` | `Int` | No | `@default(0)` | Incremented on sign-out and password change to invalidate JWTs |
| `termsAcceptedAt` | `DateTime?` | Yes | `NULL` | Timestamp when user accepted Terms of Service on signup (`NULL` for pre-consent accounts) |
| `privacyAcceptedAt` | `DateTime?` | Yes | `NULL` | Timestamp when user accepted Privacy Policy on signup (`NULL` for pre-consent accounts) |
| `policyVersion` | `String?` | Yes | `NULL` | Server-stamped `POLICY_VERSION` accepted at signup (`NULL` for pre-consent accounts) |
| `paymentAccounts` | `Json?` | Yes | `NULL` | PostgreSQL `JSONB`; shape defined in Section 5 |

**Relations:** `memberships` (`Membership[]`), `ownedGroups` (`Group[]` via `"GroupOwner"`), `payouts` (`Round[]` via `"RoundRecipient"`), `sentInvites` (`Invite[]` via `"SentInvite"`), `receivedInvites` (`Invite[]` via `"ReceivedInvite"`), `activities` (`Activity[]`), `payments` (`Payment[]`), `notifications` (`Notification[]`).

### 3.2 `Group`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `name` | `String` | No | `@unique` | Globally unique group name (3–50 chars via Zod) |
| `description` | `String?` | Yes | `NULL` | Optional group description (<= 500 chars via Zod) |
| `contributionAmount` | `Int` | No | `CHECK (> 0 AND <= 10000)` | Whole-peso per-turn base contribution (50–10,000 via Zod) |
| `billingCycle` | `BillingCycle` | No | — | Cadence enum (`DAILY`, `WEEKLY`, `BIMONTHLY`, `MONTHLY`, `QUARTERLY`) |
| `payoutSequence` | `PayoutSequence` | No | `@default(MANUAL)` | Slot assignment mode (`RANDOM`, `MANUAL`, `FREECHOOSING`) |
| `cycleDuration` | `Int` | No | `CHECK (>= 1 AND <= 10)` | Number of full rotation cycles (`1..10` via Zod & `GROUP_RULE_LIMITS.maxCyclesPerGroup`) |
| `maxMembers` | `Int` | No | `CHECK (>= 3 AND <= 50)` | Member capacity (capped by organizer's `SubscriptionPlan`) |
| `inviteCode` | `String?` | Yes | `@unique` | 12-char uppercase hex code (`generateInviteCode`); cleared to `NULL` on `startGroupCycle` |
| `organizerId` | `String` | No | FK -> `User.id` | Group owner/organizer (`@@index([organizerId])`) |
| `isOrganizerParticipating` | `Boolean` | No | `@default(true)` | `true` enrolls organizer at Slot #1 (`organizerFeeAmount = 0`); `false` requires `organizerFeeAmount > 0` (enforced by `Group_organizerFee_participation_check`) |
| `organizerFeeAmount` | `Int` | No | `@default(0)`, `CHECK (>= 0 AND <= 1000)` | Optional one-time fee when `isOrganizerParticipating = false` (`1..1,000` via Zod) |
| `startDate` | `DateTime?` | Yes | `NULL` | `NULL` = `PENDING`; set when organizer triggers `startGroupCycle` |
| `gracePeriodDays` | `Int` | No | `@default(0)`, `CHECK (>= 0 AND <= 7)` | Days past `targetDate` before daily late penalty accrues (`0..7` via Zod) |
| `latePenaltyAmount` | `Int` | No | `@default(0)`, `CHECK (>= 0 AND <= 10)` | Whole-number daily percentage rate (`0..10`%) used in penalty calculation |
| `allowedPaymentMethods` | `PaymentMethodType[]` | No | — | PostgreSQL enum array (`E_WALLET`, `BANK_TRANSFER`, `CASH`; Zod defaults `["CASH"]`) |
| `paymentDetails` | `String?` | Yes | `NULL` | Organizer receiving instructions (<= 500 chars via Zod) |
| `createdAt` | `DateTime` | No | `@default(now())` | Group creation timestamp |

**Relations:** `organizer` (`User` via `"GroupOwner"`), `invites` (`Invite[]`), `memberships` (`Membership[]`), `rounds` (`Round[]`), `activities` (`Activity[]`), `payments` (`Payment[]`), `notifications` (`Notification[]`).

### 3.3 `Round`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Owning group |
| `cycleNumber` | `Int` | No | `CHECK ("cycleNumber" >= 1)` | 1-based cycle index (`1..cycleDuration`) |
| `roundNumber` | `Int` | No | `CHECK ("roundNumber" >= 1)` | 1-based turn slot index within cycle (`1..memberCount`) |
| `recipientId` | `String` | No | FK -> `User.id` | Assigned `Beneficiary` for this turn |
| `targetDate` | `DateTime` | No | — | Calculated due/payout target timestamp |
| `status` | `RoundStatus` | No | `@default(PENDING)` | Lifecycle state: `PENDING` -> `DISBURSED` -> `RECEIVED` |
| `disbursedAt` | `DateTime?` | Yes | `NULL` | Set when organizer records Stage 3 disbursement |
| `receivedAt` | `DateTime?` | Yes | `NULL` | Set when beneficiary confirms Stage 4 receipt |
| `disbursementReferenceNumber` | `String?` | Yes | `NULL` | Organizer disbursement transaction reference |
| `disbursementProofUrl` | `String?` | Yes | `NULL` | Base64 proof data URL (`<= 7,000,000` chars) |
| `receiptNotes` | `String?` | Yes | `NULL` | Optional beneficiary confirmation note (<= 200 chars via Zod) |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Auto-updated timestamp |

**Constraints & Indexes:** `@@unique([groupId, cycleNumber, roundNumber])`, `@@index([groupId, status, cycleNumber, roundNumber])`. (`Round_recipientId_idx` was dropped in migration `20261216000000_phase3_schema_and_indexes`.)
**Relations:** `group` (`Group`, `onDelete: Cascade`), `recipient` (`User` via `"RoundRecipient"`), `payments` (`Payment[]`).

### 3.4 `Membership`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `userId` | `String` | No | FK -> `User.id` | Participating member |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Target group |
| `position` | `Int` | No | `CHECK ("position" >= 1)` | 1-based payout rotation slot |
| `joinedAt` | `DateTime` | No | `@default(now())` | Membership timestamp |

> Legacy columns `preferredPaymentMethod` and `paymentAccountDetails` were dropped in migration `20261216000000_phase3_schema_and_indexes`.

**Constraints:** `@@unique([userId, groupId])`, `@@unique([groupId, position])`.
**Relations:** `user` (`User`), `group` (`Group`, `onDelete: Cascade`).

### 3.5 `Payment`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Owning group |
| `roundId` | `String` | No | FK -> `Round.id` (`onDelete: Cascade`) | Target collection round |
| `userId` | `String` | No | FK -> `User.id` | Contributing member (or participating organizer) |
| `paymentMethod` | `PaymentMethodType` | No | — | Chosen payment method (`E_WALLET`, `BANK_TRANSFER`, `CASH`) |
| `baseAmount` | `Int` | No | `CHECK ("baseAmount" > 0)` | Snapshot of `Group.contributionAmount` |
| `penaltyAmount` | `Int` | No | `@default(0)`, `CHECK (>= 0)` | Computed overdue late fee |
| `organizerFeeAmount` | `Int` | No | `@default(0)`, `CHECK (>= 0)` | One-time non-participating organizer fee (collected once per member) |
| `totalAmount` | `Int` | No | `CHECK ("totalAmount" = "baseAmount" + "penaltyAmount" + "organizerFeeAmount")` | Exact sum of components |
| `referenceNumber` | `String?` | Yes | `NULL` | Required (>= 3 chars) for digital channels; optional for `CASH` |
| `proofUrl` | `String?` | Yes | `NULL` | Base64 receipt data URL (`<= 7,000,000` chars); required for digital channels |
| `status` | `PaymentStatus` | No | `@default(PENDING)` | `PENDING`, `VERIFIED`, or `REJECTED` |
| `verificationSource` | `PaymentVerificationSource?` | Yes | `NULL` | `ORGANIZER_APPROVED`, `ORGANIZER_SELF_ATTESTED`, or `NULL` while unverified |
| `rejectionReason` | `String?` | Yes | `NULL` | Reason provided on rejection (5–300 chars via Zod); cleared on resubmission |
| `rejectionProofUrl` | `String?` | Yes | `NULL` | Optional organizer rejection proof data URL; cleared on resubmission |
| `verifiedAt` | `DateTime?` | Yes | `NULL` | Timestamp of approval or organizer self-attestation |
| `createdAt` | `DateTime` | No | `@default(now())` | Submission timestamp |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Auto-updated timestamp (updated on verification, rejection, or resubmission) |

**Constraints & Indexes:** `@@unique([groupId, roundId, userId])`, `@@index([roundId, status])`, `@@index([groupId, status, createdAt])`, `@@index([groupId, userId, status])`, plus `Payment_verified_state_check` (`VERIFIED` requires non-null `verifiedAt` and `verificationSource`).
**Relations:** `group` (`Group`, `onDelete: Cascade`), `user` (`User`), `round` (`Round`, `onDelete: Cascade`).

### 3.6 `Activity`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `userId` | `String` | No | FK -> `User.id` | Acting or affected user |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Group feed scope |
| `activity` | `ActivityType` | No | — | Event classification enum |
| `description` | `String` | No | — | Human-readable ledger log entry |
| `createdAt` | `DateTime` | No | `@default(now())` | Event timestamp |

**Indexes:** `@@index([groupId, createdAt(sort: Desc)])`, `@@index([groupId, activity, createdAt(sort: Desc)])`. (`Activity_userId_idx` was dropped in migration `20261216000000_phase3_schema_and_indexes`.)
**Relations:** `user` (`User`), `group` (`Group`, `onDelete: Cascade`).

### 3.7 `Notification`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `userId` | `String` | No | FK -> `User.id` | Recipient user |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Related group |
| `notificationType` | `NotificationType` | No | — | Category enum (`PAYMENT`, `PAYOUT`, `REMINDER`, `ANNOUNCEMENT`, `SYSTEM`) |
| `description` | `String` | No | — | Notification message text |
| `isRead` | `Boolean` | No | `@default(false)` | Read flag |
| `createdAt` | `DateTime` | No | `@default(now())` | Creation timestamp |

**Indexes:** `@@index([groupId])`, `@@index([userId, createdAt(sort: Desc)])`, plus partial SQL index `Notification_userId_unread_idx` (`ON "Notification"("userId") WHERE "isRead" = false`). (`Notification_userId_isRead_idx` was dropped in migration `20261216000000_phase3_schema_and_indexes`.)
**Relations:** `user` (`User`), `group` (`Group`, `onDelete: Cascade`).

### 3.8 `Invite`
| Column | Prisma Type | Nullable | Default / Attributes | Notes |
| --- | --- | --- | --- | --- |
| `id` | `String` | No | `@id @default(uuid())` | Primary key (UUID v4) |
| `groupId` | `String` | No | FK -> `Group.id` (`onDelete: Cascade`) | Target group |
| `status` | `InviteStatus` | No | `@default(PENDING)` | Invitation state (`PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED`) |
| `organizerId` | `String` | No | FK -> `User.id` | Inviting organizer |
| `inviteeId` | `String` | No | FK -> `User.id` | Target invited user |
| `createdAt` | `DateTime` | No | `@default(now())` | Creation timestamp |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Auto-updated timestamp |

**Constraints & Indexes:** `@@unique([groupId, inviteeId])`, `@@index([inviteeId, status, createdAt(sort: Desc)])`. (`Invite_organizerId_idx` was dropped in migration `20261216000000_phase3_schema_and_indexes`.)
**Relations:** `group` (`Group`, `onDelete: Cascade`), `organizer` (`User` via `"SentInvite"`), `invitee` (`User` via `"ReceivedInvite"`).

## 4. Enum Definitions (All 10 Enums)

| Enum Name | Exact Values | Used By |
| --- | --- | --- |
| `InviteStatus` | `PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED` | `Invite.status` |
| `ActivityType` | `PAYMENT`, `PAYMENT_OVERDUE`, `PAYMENT_VERIFIED`, `PAYMENT_REJECTED`, `PAYOUT_DISBURSED`, `PAYOUT_RECEIVED`, `PENALTY_APPLIED`, `CYCLE_STARTED`, `CYCLE_CLOSED`, `ROTATED`, `ANNOUNCEMENT` | `Activity.activity` |
| `BillingCycle` | `DAILY`, `WEEKLY`, `BIMONTHLY`, `MONTHLY`, `QUARTERLY` | `Group.billingCycle` |
| `RoundStatus` | `PENDING`, `DISBURSED`, `RECEIVED` | `Round.status` |
| `PayoutSequence` | `RANDOM`, `MANUAL`, `FREECHOOSING` | `Group.payoutSequence` |
| `PaymentMethodType` | `E_WALLET`, `BANK_TRANSFER`, `CASH` | `Group.allowedPaymentMethods[]`, `Payment.paymentMethod` |
| `PaymentStatus` | `PENDING`, `VERIFIED`, `REJECTED` | `Payment.status` |
| `PaymentVerificationSource` | `ORGANIZER_APPROVED`, `ORGANIZER_SELF_ATTESTED` | `Payment.verificationSource` |
| `NotificationType` | `PAYMENT`, `PAYOUT`, `REMINDER`, `ANNOUNCEMENT`, `SYSTEM` | `Notification.notificationType` |
| `SubscriptionPlan` | `FREE`, `PRO`, `PREMIUM` | `User.subscriptionPlan` |

## 5. `User.paymentAccounts` JSON Shape

`User.paymentAccounts` is stored as nullable PostgreSQL `JSONB` and validated by `paymentAccountDetailsSchema` (`packages/shared-schemas/src/users/payment-accounts.schema.ts`):

```json
{
  "gcashName": "Optional string (max 100 chars) or empty string",
  "gcashNumber": "Optional 11-digit PH mobile string (/^09\\d{9}$/) or empty string",
  "mayaName": "Optional string (max 100 chars) or empty string",
  "mayaNumber": "Optional 11-digit PH mobile string (/^09\\d{9}$/) or empty string",
  "bankName": "Optional string (max 100 chars) or empty string",
  "bankAccountNumber": "Optional 7-15 digit string (/^\\d{7,15}$/) or empty string"
}
```

- Saving via `PATCH /users/me/payment-accounts` requires at least one non-empty account number (`gcashNumber`, `mayaNumber`, or `bankAccountNumber`).
- `hasPaymentAccountForMethod` (`packages/shared-schemas/src/common/has-usable-payment-account.ts`) checks `gcashNumber || mayaNumber` for `E_WALLET`, `bankAccountNumber` for `BANK_TRANSFER`, and always returns `true` for `CASH`.
- In `GroupsCoreService.getGroupById` (`apps/api/src/modules/groups/services/groups-core.service.ts`), `user.paymentAccounts` on memberships is stripped from the response unless the requester is the `Group.organizerId` or the owning `Member`.

## 6. Constraints, Indexes & Referential Actions

### 6.1 PostgreSQL `CHECK` Constraints (`21` Total, Outside Prisma Schema Syntax)
Added by `20261214000000_harden_indexes_and_constraints` (`11` constraints) and `20261216000000_phase3_schema_and_indexes` (`10` constraints):

| Table | Constraint Name | Expression |
| --- | --- | --- |
| `Group` | `Group_contributionAmount_check` | `"contributionAmount" > 0` |
| `Group` | `Group_contributionAmount_max_check` | `"contributionAmount" <= 10000` |
| `Group` | `Group_cycleDuration_check` | `"cycleDuration" >= 1` |
| `Group` | `Group_cycleDuration_max_check` | `"cycleDuration" <= 10` |
| `Group` | `Group_maxMembers_check` | `"maxMembers" >= 3` |
| `Group` | `Group_maxMembers_max_check` | `"maxMembers" <= 50` |
| `Group` | `Group_gracePeriodDays_check` | `"gracePeriodDays" >= 0` |
| `Group` | `Group_gracePeriodDays_max_check` | `"gracePeriodDays" <= 7` |
| `Group` | `Group_latePenaltyAmount_check` | `"latePenaltyAmount" >= 0` |
| `Group` | `Group_latePenaltyAmount_max_check` | `"latePenaltyAmount" <= 10` |
| `Group` | `Group_organizerFeeAmount_check` | `"organizerFeeAmount" >= 0` |
| `Group` | `Group_organizerFeeAmount_max_check` | `"organizerFeeAmount" <= 1000` |
| `Group` | `Group_organizerFee_participation_check` | `("isOrganizerParticipating" = true AND "organizerFeeAmount" = 0) OR ("isOrganizerParticipating" = false AND "organizerFeeAmount" > 0)` |
| `Round` | `Round_cycleNumber_check` | `"cycleNumber" >= 1` |
| `Round` | `Round_roundNumber_check` | `"roundNumber" >= 1` |
| `Membership` | `Membership_position_check` | `"position" >= 1` |
| `Payment` | `Payment_baseAmount_check` | `"baseAmount" > 0` |
| `Payment` | `Payment_penaltyAmount_check` | `"penaltyAmount" >= 0` |
| `Payment` | `Payment_organizerFeeAmount_check` | `"organizerFeeAmount" >= 0` |
| `Payment` | `Payment_totalAmount_check` | `"totalAmount" = "baseAmount" + "penaltyAmount" + "organizerFeeAmount"` |
| `Payment` | `Payment_verified_state_check` | `("status" <> 'VERIFIED') OR ("verifiedAt" IS NOT NULL AND "verificationSource" IS NOT NULL)` |

### 6.2 Foreign-Key Referential Actions (`onDelete`)
- **Explicit Cascade (`7` FKs):** `Round.group`, `Membership.group`, `Payment.group`, `Payment.round`, `Activity.group`, `Notification.group`, and `Invite.group` all define `onDelete: Cascade` (`ON DELETE CASCADE ON UPDATE CASCADE`).
- **Default `RESTRICT` (`8` FKs):** User-owning FKs (`Group.organizer`, `Membership.user`, `Round.recipient`, `Payment.user`, `Activity.user`, `Notification.user`, `Invite.organizer`, `Invite.invitee`) default to `ON DELETE RESTRICT ON UPDATE CASCADE`.
- **Operational Impact:** `GroupsCoreService.deleteGroup` executes `tx.group.delete` directly inside `$transaction` (relying on PostgreSQL `ON DELETE CASCADE` for all group child records) after asserting `!group.startDate` and no other members remain joined. There is no self-serve user account deletion endpoint; deleting a `User` directly is blocked by `RESTRICT` constraints.

## 7. Migration History Summary (`36` Migrations)

All `36` migrations under `apps/api/prisma/migrations/` were verified directly against their `migration.sql` files:

| # | Migration Directory | Summary of Schema / Data Change |
| --- | --- | --- |
| 1 | `20260609071906_init` | Created initial `User`, `Group`, `Membership` tables, `User_email_key`, `Membership_userId_groupId_key`, and `RESTRICT` FKs |
| 2 | `20260616000206_remove_contact_optional` | Made `User.contactNumber` `NOT NULL` |
| 3 | `20260618143209_update_group_model` | Created `BillingCycle` enum; added `billingCycle`, `cycleDuration`, `totalPayout` to `Group` |
| 4 | `20260618222948_add_unique_constraint_on_group_model` | Added temporary `Group_name_startDate_key` unique index |
| 5 | `20260620015201_add_group_model` | Created `RoundStatus` (`PENDING`, `PAID`) and `Round` table (`Round_groupId_roundNumber_key`) |
| 6 | `20260620140304_update_models` | Dropped `Group.totalPayout`, `User_email_key`, and temp `Group.billingCycle` default; added `User_email_contactNumber_key`, `inviteCode`, `maxMembers`, `organizerId` on `Group`, `joinedAt` on `Membership`, `cycleNumber` & `recipientId` on `Round`; replaced `Round` unique key with `(groupId, cycleNumber, roundNumber)` |
| 7 | `20260620141323_update_user_model` | Replaced composite `(email, contactNumber)` index with individual `User_email_key` and `User_contactNumber_key` |
| 8 | `20260702133119_add_payout_sequence` | Created `PayoutSequence` (`RANDOM`, `MANUAL`, `VOTING`); switched `Group` uniqueness to `Group_name_key` |
| 9 | `20260702134718_make_start_date_optional` | Made `Group.startDate` nullable |
| 10 | `20260703011932_add_unique_group_position` | Added `Membership_groupId_position_key` |
| 11 | `20260705042132_add_payout_sequence_enum` | Replaced `VOTING` with `FREECHOOSING` in `PayoutSequence` |
| 12 | `20260711041354_update_payout_sequence_default` | Changed `Group.payoutSequence` default from `RANDOM` to `MANUAL` |
| 13 | `20260720001356_add_activity_table` | Created `ActivityType` enum and `Activity` table |
| 14 | `20260720003557_update_activity_enums` | Replaced `ActivityType` values with cycle/payment ledger events (`PAYMENT`, `PAYMENT_OVERDUE`, `PAYMENT_VERIFIED`, `PAYOUT_DISBURSED`, `PENALTY_APPLIED`, `CYCLE_STARTED`, `CYCLE_CLOSED`, `ROTATED`) |
| 15 | `20260807084932_add_announcement_activity_type` | Added `ANNOUNCEMENT` to `ActivityType`; replaced unique `Activity_userId_groupId_key` with non-unique `groupId` and `userId` indexes |
| 16 | `20260807085626_update_invite_code_optional` | Made `Group.inviteCode` nullable |
| 17 | `20260810145841_add_payment_rules_and_backup_fund` | Created `PaymentMethodType`, `BackupFundAction`, `PaymentStatus`, `Payment` table, `PAYMENT_REJECTED` activity, payment rule columns on `Group`, and payment preference columns on `Membership` |
| 18 | `20260811225403_add_notification_model` | Created `Notification` table (initially typed with `ActivityType`) |
| 19 | `20260812001629_update_notification_type` | Created `NotificationType` enum; dropped `"activity"` and added `"notificationType"` (no row data migration) |
| 20 | `20260813003014_add_payment_method_on_user` | Added `User.paymentAccounts` (`JSONB`) |
| 21 | `20260816000000_remove_backup_fund_column` | Removed backup-fund columns (`backupFundAction`, `backupFundPerTurn`, `enableBackupFund`, `Payment.backupFundAmount`) and dropped `BackupFundAction` enum |
| 22 | `20260824073224_add_updated_at_timestamps` | Added and backfilled `Payment.updatedAt` and `Round.updatedAt` |
| 23 | `20260824213000_unique_payment_per_round` | Added `Payment_groupId_roundId_userId_key` unique index |
| 24 | `20260826090000_harden_payout_and_sessions` | Renamed `RoundStatus` `PAID` -> `DISBURSED`, added `RECEIVED`, added `ActivityType.PAYOUT_RECEIVED`, added `User.sessionVersion`, and added `Round` disbursement/receipt fields |
| 25 | `20260831091148_add_organizer_participation_and_fee` | Added `Group.isOrganizerParticipating`, `Group.organizerFeeAmount`, and `Payment.organizerFeeAmount` |
| 26 | `20260906120445_add_invite_model` | Created `InviteStatus` enum and `Invite` table |
| 27 | `20260907004102_add_constraint_on_invite_model` | Added `Invite_groupId_inviteeId_key`, indexes, and `ON DELETE CASCADE` on `Invite.groupId` |
| 28 | `20260916084848_add_subscription_plan` | Created `SubscriptionPlan` enum and added `User.subscriptionPlan` (default `FREE`) |
| 29 | `20260921074032_add_user_avatar_url` | Added `User.avatarUrl` |
| 30 | `20260922080351_add_payment_verification_source` | Created `PaymentVerificationSource` enum and added `Payment.verificationSource` |
| 31 | `20260922120000_backfill_payment_verification_source` | Backfilled `Payment.verificationSource` (`ORGANIZER_SELF_ATTESTED` vs `ORGANIZER_APPROVED`) for pre-existing `VERIFIED` payments |
| 32 | `20261214000000_harden_indexes_and_constraints` | Replaced single-column indexes with composite/descending indexes across `Group`, `Round`, `Payment`, `Activity`, `Notification`, `Invite`; added `11` PostgreSQL `CHECK` constraints |
| 33 | `20261215000000_add_group_cascade_deletes` | Added `ON DELETE CASCADE` on `Round.groupId`, `Membership.groupId`, `Payment.groupId`, `Activity.groupId`, and `Notification.groupId` |
| 34 | `20261215120000_cascade_payment_round_delete` | Added `ON DELETE CASCADE` on `Payment.roundId` |
| 35 | `20261216000000_phase3_schema_and_indexes` | Dropped `Membership.preferredPaymentMethod` & `paymentAccountDetails`; dropped 4 unused indexes; added `Activity_groupId_activity_createdAt_idx` & partial `Notification_userId_unread_idx`; added `10` upper-bound/state `CHECK` constraints on `Group`, `Round`, and `Payment` |
| 36 | `20261219000000_add_user_policy_consent` | Added nullable `User.termsAcceptedAt`, `User.privacyAcceptedAt`, and `User.policyVersion` columns for signup consent records |

## 8. Schema Risks & Owner Decisions

- **Inline Base64 Media Storage:** Until S3 presigned uploads (`S3Module`/`S3Service`, parked Post-MVP) are activated, up to 7 MB EXIF-stripped base64 strings (`Payment.proofUrl`, `Payment.rejectionProofUrl`, `Round.disbursementProofUrl`) and up to 2 MB strings (`User.avatarUrl`) are stored directly in PostgreSQL `TEXT` columns.
- **Data Retention, Archival & Account Deletion Policies:** `[TBD — Owner Decision Required]`
