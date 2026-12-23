# Security Architecture & Threat Assessment

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/src/main.ts`, `apps/api/src/configs/env.schema.ts`, `apps/api/src/commons/**`, `apps/api/src/infrastructure/**`, `apps/api/src/modules/auth/**`, `apps/api/src/modules/token/**`, `apps/api/src/modules/users/**`, `apps/api/src/modules/groups/**`, `apps/api/src/modules/invites/**`, `apps/api/src/modules/payments/**`, `apps/api/src/modules/activity/**`, `apps/api/src/modules/notifications/**`, `apps/api/src/modules/ai/**`, `apps/api/src/modules/health/**`, `apps/api/src/modules/websocket/**`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `packages/shared-schemas/src/**`, `apps/web/next.config.ts`, `apps/web/src/shared/lib/axios.ts`, `apps/web/src/features/auth/**`, `docker-compose.prod.yaml` |
| **Related Docs** | [System Architecture](./architecture.md), [System Design](./system-design.md), [Database Schema](./db-schema.md), [REST API & WebSocket Contract](./api-design.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Known Issues](../project-management/known-issues.md), [Realignment Backlog](../project-management/backlog.md) |

---

## 1. Security Model & Trust Boundaries

Siklo operates as a **non-custodial shared ledger** (`0%` platform cuts; `apps/web/src/shared/constants/financial-workflow.constants.ts`). The platform never holds, settles, or processes real money; instead, it protects ledger integrity, role boundaries (`Organizer`, `Member`, `Beneficiary`), payment proof authenticity, and user PII across four trust boundaries:

1. **Browser Client (`apps/web`) -> Express/Socket.IO Edge (`apps/api/src/main.ts`, `websocket.gateway.ts`):** Untrusted internet boundary; enforced via TLS (in prod), strict `FRONTEND_URL` CORS, unsafe-method `Origin` checks, security headers, tiered JSON size limits, and `HttpOnly` cookie sessions.
2. **NestJS Guard & Validation Layer (`JwtAuthGuard`, `ZodValidationPipe`, `ParseUUIDPipe`):** Verifies JWT signature, DB `sessionVersion`, and strict Zod DTO/UUID schemas before invoking business services.
3. **Domain Service & PostgreSQL Boundary (`PrismaService` + row locks + SQL `CHECK` constraints):** Enforces group ownership/membership RBAC, plan quotas, state-machine compare-and-swap transitions, and `FOR UPDATE` serialization.
4. **External Backing Infrastructure (Redis, Gemini/Ollama, S3):** Rate-limiting counters (`RateLimitService`), AI assistant inference (`AiService`), and scaffolded object storage (`S3Service`).

---

## 2. Authentication & Session Model

### 2.1 Password Hashing & Timing-Safe Verification
- **Password Policy (`packages/shared-schemas/src/auth/signup.schema.ts`, `password.schema.ts`):** `8` to `72` characters (the `72`-character ceiling prevents silent `bcrypt` input truncation). `changePasswordSchema` requires `newPassword !== currentPassword` and confirmation match.
- **Hashing (`apps/api/src/modules/auth/auth.service.ts`):** Uses `bcrypt` (`^6.0.0`) with **10 salt rounds** (`bcrypt.hash(password, 10)`).
- **Account Enumeration Timing Mitigation:** When `AuthService.signIn` does not find a matching email, it still runs `bcrypt.compare(data.password, DUMMY_BCRYPT_HASH)` before throwing `401 UnauthorizedException('Invalid credentials. Please check and try again.')`.
  - *Note:* `POST /users` intentionally returns `409 Conflict` on duplicate `email` or `contactNumber` (registration uniqueness feedback), and `POST /invites` returns `404 Not Found` (`'User with this email does not exist.'`) to authenticated organizers inviting members by email.

### 2.2 Cookie Contract & JWT Structure
- **Cookie Settings (`apps/api/src/modules/auth/auth.constants.ts`):**
  - Name: `access_token`
  - `httpOnly: true` (inaccessible to browser JavaScript / XSS `document.cookie` reads)
  - `secure: process.env.NODE_ENV === 'production'`
  - `sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'`
  - `path: '/'`
  - `maxAge: 24 * 60 * 60 * 1000` (`86,400,000` ms / 24 hours)
- **JWT Signing (`apps/api/src/modules/token/token.module.ts`, `token.service.ts`):**
  - Signed with `JWT_ACCESS_TOKEN` (`envSchema` requires `string().min(32)`) using `@nestjs/jwt` default HMAC-SHA256 (`HS256`) and `expiresIn: '1d'`.
  - Claims: `{ sub: userId, sessionVersion: number }` (`JwtPayload`).
- **No Refresh Token Flow:** Only a single `access_token` cookie exists (no `JWT_REFRESH_TOKEN`).

### 2.3 Instant Global Session Revocation (`sessionVersion`)
- **HTTP Verification (`apps/api/src/commons/guards/jwt-auth.guard.ts`):** Every `@UseGuards(JwtAuthGuard)` request verifies the JWT signature/expiry and executes `prisma.user.findUnique({ where: { id: payload.sub }, select: { sessionVersion: true } })`, rejecting stale tokens (`user.sessionVersion !== payload.sessionVersion`) with `401 UnauthorizedException('Invalid session')`. Database failures propagate as `500` rather than falsely returning `401`.
- **WebSocket Verification (`apps/api/src/modules/websocket/websocket.gateway.ts`):** Socket.IO handshake middleware parses `access_token` from `client.handshake.headers.cookie`, verifies the JWT and `payload.exp`, checks `User.sessionVersion` against PostgreSQL, schedules an auto-disconnect timer (`expiryTimer`) at token expiry, and re-checks `client.data.exp` on `join-group`.
- **Revocation Triggers:**
  - `POST /auth/signout` (`AuthService.signOut`): If a valid `access_token` cookie is present, increments `User.sessionVersion` (CAS) and disconnects all active sockets in room `user_<userId>` via `WebsocketService.disconnectUser(userId)`, then clears `access_token`.
  - `PATCH /users/me/profile` (`UsersService.updateUserProfile`): Email changes require valid `currentPassword` (`400` otherwise), increment `User.sessionVersion`, disconnect active sockets, and reissue a refreshed `access_token` cookie.
  - `PATCH /users/me/password` (`UsersService.changeUserPassword`): Atomically updates password hash and increments `User.sessionVersion`, disconnects user's active sockets, and clears `access_token`.
- **Manual Recovery Boundary:** `/forgot-password` (`apps/web/src/features/auth/forgot-password/`) is an **Intentional Manual Process** directing users to `support@siklo.ph` — no unauthenticated password-reset token endpoint exists.
- **Affirmative Signup Consent (RA 10173):** `/signup` renders an unchecked required checkbox (`acceptedPolicies`) linking to `/policy?tab=terms` and `/policy?tab=privacy` (`POLICY_VERSION = "2026-12-19"`). `POST /users` requires `acceptedPolicies: true`, strips the boolean before persistence, and stamps `termsAcceptedAt`, `privacyAcceptedAt`, and `policyVersion` server-side as nullable `User` columns (existing rows remain `NULL`). Policies identify John David Gaspar as the independent non-commercial operator and privacy contact (`support@siklo.ph`).

---

## 3. Authorization, RBAC & Data Integrity Controls

### 3.1 Role Matrix & Enforcement Locations

| Role / Capability | Enforced Checks & Guards | Code Reference |
| --- | --- | --- |
| **Authenticated User** | `@UseGuards(JwtAuthGuard)` on all endpoints except `GET /health`, `POST /auth/signin`, `POST /auth/signout`, `POST /users` | `apps/api/src/modules/**/*.controller.ts` |
| **Group Member / Organizer Access** | Group read (`GET /groups/:id`), activity read (`GET /groups/:groupId/activities`), and WS `join-group` verify `organizerId === userId` OR `memberships.some.userId === userId` | `groups.repository.ts`, `activity.service.ts`, `websocket.gateway.ts` |
| **Group Organizer Only** | `startGroupCycle`, `updateGroup`, `deleteGroup`, `removeMember`, `sendAnnouncement`, `createInvite`, `getPendingPayments`, `verifyPayment`, `rejectPayment`, `disbursePayout` check `group.organizerId === userId` (`403 Forbidden`) | `groups-core.service.ts`, `groups-cycle.service.ts`, `groups-members.service.ts`, `groups-turns.service.ts`, `invites.service.ts`, `payments-*.service.ts` |
| **Participating Member Only** | `selectSlot`, `submitPayment`, and `confirmPayoutReceipt` require an existing `Membership` record (`403 Forbidden` if excluded non-participating organizer) | `groups-turns.service.ts`, `payments-submission.service.ts`, `payments-payout.service.ts` |
| **Designated Beneficiary Only** | `confirmPayoutReceipt` checks `round.recipientId === recipientUserId` (`403 Forbidden`) | `payments-payout.service.ts` |
| **Subscription Plan Quotas** | `createGroup` and `updateGroup` check `SUBSCRIPTION_PLAN_LIMITS` (`FREE`: 1 active owned group / 10 members; `PRO`: 5 / 25; `PREMIUM`: unlimited / 50); participating `createGroup`, `joinGroup`, and `acceptInvite` enforce `maxActiveJoinedGroupsPerUser: 3` (`409`); `AiService.handleMessage` enforces `SubscriptionPlan.PREMIUM` (`403 Forbidden`) before consuming quota | `groups-core.service.ts`, `groups-members.service.ts`, `ai.service.ts`, `subscription-plan.constants.ts` |
| **Self-Attestation Guard** | `verifyPayment` & `rejectPayment` reject organizer's own payment (`payment.userId === organizerUserId` -> `409 Conflict`); organizer contributions auto-verify only via `submitPayment` with `PaymentVerificationSource.ORGANIZER_SELF_ATTESTED` | `payments-submission.service.ts` |

### 3.2 Existence Hiding & Field Redaction
- **Group Existence Hiding (`GET /groups/:id`):** `GroupsRepository.getGroupById` filters by `id` AND `(organizerId = userId OR memberships.some.userId = userId)`, throwing `404 NotFoundException('Group not found')` for unauthorized callers instead of leaking group existence via `403`. *(Note: `GET /groups/:groupId/activities` throws `403 ForbiddenException` if missing or unauthorized.)*
- **Peer Field Redaction (`GroupsCoreService.getGroupById` & `getUsersGroup`):** `getUsersGroup` conditionally strips `inviteCode` (never selects the other sensitive fields below). `getGroupById` strips `inviteCode` for non-organizers; strips `member.user.paymentAccounts` unless `isOrganizer || member.userId === userId`; strips payment `proofUrl`, `referenceNumber`, `rejectionProofUrl`, and `rejectionReason` for peers; strips round `disbursementProofUrl`, `disbursementReferenceNumber`, and `receiptNotes` unless `isOrganizer || round.recipientId === userId`. New `Activity.description` writes omit `referenceNumber`, `rejectionReason`, `disbursementReferenceNumber`, and `receiptNotes` (`GAP-001`, fixed `2026-12-20`, uncommitted; `rejectionReason` stays in private payer-only notifications).
- **Credential Stripping:** `UsersRepository.findUserById` explicitly selects safe fields and omits `password` and `sessionVersion`.
- **Error Log Hygiene (`HttpExceptionFilter`):** Logs `request.path` (omitting query strings) and masks `500` details behind `'An unexpected error occurred'`.

### 3.3 Transactional Concurrency & Database Invariants
- **Pessimistic Row Locks (Consistent `User -> Group` Order):** `lockUserForUpdate` precedes `lockGroupForUpdate` in `addMemberToGroupInTx` (and `createGroup` locks `User`), eliminating cross-group join races and deadlocks. `lockGroupForUpdate` serializes `startGroupCycle`, `deleteGroup`, `updateGroup`, `removeMember`, `selectSlot`, `createInvite`, `submitPayment`, `disbursePayout`, and `confirmPayoutReceipt`.
- **Optimistic Compare-And-Swap (CAS):** `updateMany` gated by expected state prevents double state transitions in `verifyPayment` (`PENDING`), `rejectPayment` (`PENDING`), `resubmitPaymentRecord` (`REJECTED`, or `REJECTED`/`PENDING` for organizer), `disbursePayout` (`RoundStatus.PENDING`), `confirmPayoutReceipt` (`RoundStatus.DISBURSED`), `acceptInvite` (`InviteStatus.PENDING`), `declineInvite` (`InviteStatus.PENDING`), and `signOut` (`sessionVersion`).
- **Database `CHECK` Constraints & Cascades:** Full list maintained canonically in [Database Schema](./db-schema.md#61-postgresql-check-constraints-21-total-outside-prisma-schema-syntax).

### 3.4 WebSocket Room Authorization & Eviction
- `WebsocketGateway.handleJoinGroup` validates `roomId` with `uuidSchema`, re-checks JWT expiry, and queries PostgreSQL for organizer or membership authorization before `client.join(validRoomId)`.
- `GroupsMembersService.removeMember` calls `WebsocketService.evictUserFromGroup(memberUserId, groupId)` (`socketsLeave(groupId)`) **before** broadcasting `ROTATED` activity so removed members never receive the post-removal broadcast.

---

## 4. CSRF, Origin Protection & Security Headers

### 4.1 Cross-Origin & CSRF Defenses
Because production deployments can host `apps/web` and `apps/api` on separate origins, `getAccessTokenCookieOptions()` sets `sameSite: 'none'` when `NODE_ENV === 'production'`. Under `SameSite=None`, browsers send `access_token` on cross-site requests, making origin validation mandatory:

1. **HTTP CORS (`apps/api/src/main.ts`):** `app.enableCors({ origin: [frontendOrigin], credentials: true })` prevents unauthorized origins from reading cross-origin HTTP responses.
2. **HTTP Unsafe-Method Origin Guard (`apps/api/src/main.ts`):** Intercepts every method not in `['GET', 'HEAD', 'OPTIONS']` and returns `403 { message: 'Request origin is not allowed' }` if:
   - `Origin` header is present and `normalizeOrigin(request.headers.origin) !== frontendOrigin`, **OR**
   - `access_token` cookie is present and `normalizeOrigin(request.headers.origin) !== frontendOrigin`.
3. **WebSocket Origin Validation (`apps/api/src/modules/websocket/websocket.gateway.ts`):**
   - `server.engine.use(...)` restricts Engine.IO `Access-Control-Allow-Origin` to `allowedOrigin` with `Access-Control-Allow-Credentials: true` and `Vary: Origin`.
   - `server.engine.opts.allowRequest` uses `normalizeOrigin`, blocks mismatched origins, and requires an `Origin` header when `NODE_ENV === 'production'`.

### 4.2 HTTP Security Headers (`apps/api/src/main.ts` & `apps/web/next.config.ts`)

| Header / Setting | Configured Value | Scope |
| --- | --- | --- |
| `x-powered-by` | Disabled (`app.disable('x-powered-by')`, `poweredByHeader: false`) | API & Web responses |
| `X-Content-Type-Options` | `nosniff` | API & Web responses |
| `X-Frame-Options` | `DENY` | API & Web responses |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | API & Web responses |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | API & Web responses |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | API & Web when `NODE_ENV === 'production'` |
| `Content-Security-Policy` | `default-src 'none'; frame-ancestors 'none'` (API) & Next.js CSP with `buildConnectSources()` (`'self'`, API/WS `http(s)` & `ws(s)` origins), `script-src 'self' 'unsafe-inline'` (`'unsafe-eval'` added in non-prod), `style-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` (Web) | API & Web responses |

---

## 5. Input Validation, Media Safety & AI Guardrails

### 5.1 Request & Parameter Validation
- **Strict Zod Schemas:** `ZodValidationPipe` parses bodies using `@siklo/shared-schemas` and `chatRequestSchema`. All path UUIDs and optional `GET /payments?groupId=` use `ParseUUIDPipe`.
- **Header Sanitization:** `HttpExceptionFilter` rejects malformed `x-request-id` values not matching `/^[A-Za-z0-9_-]{1,64}$/` and substitutes `randomUUID()` to prevent log injection / header CRLF spoofing.
- **Digital Payment Proof Rules (`packages/shared-schemas/src/common/payment-proof.validation.ts`):** For `E_WALLET` and `BANK_TRANSFER`, `validateDigitalTransferProof` requires `referenceNumber.trim().length >= 3` and non-empty `proofUrl` on both `submitPaymentSchema` and `disbursePayoutSchema`.

### 5.2 S3 Image Validation, EXIF Stripping & Body Ceilings
- `optionalProofSchema` and `safeAvatarUrlSchema` in `packages/shared-schemas/src/common/identifier.schema.ts` enforce strict 4-segment S3 object keys (`{resources}/{userId}/{category}/{unique_uuid}.{file_extension}`, `jpg|png|webp`, max `255` chars), rejecting `data:` URLs, remote URLs, path traversal, and SVG payloads.
- Receipt uploads in `apps/web/src/features/payments/hooks/useReceiptImageUpload.ts` re-encode selected images onto an offscreen `<canvas>` (`image/webp` or `image/jpeg` at `0.9` quality) into a `Blob` (`<= 5 MB`) to strip camera/GPS EXIF metadata; avatars crop via `cropImage.ts` (`400x400` JPEG `Blob`, `<= 2 MB`). Files upload directly to S3 via short-lived `300s` presigned `PUT` URLs (`POST /uploads/presign`) on form submit.
- Before saving a key to PostgreSQL, `UploadsService.validateUploadedImage` checks prefix ownership (`{resources}/{userId}/{category}/`), S3 `HeadObject` existence/size/MIME, and a 12-byte range `GetObject` magic-byte check (`JPEG`/`PNG`/`WebP`), automatically deleting invalid objects from S3. Read endpoints sign non-null keys (`300s` TTL) **after** peer redaction runs.
- Express enforces a uniform `100kb` JSON and URL-encoded body limit across all routes (`apps/api/src/main.ts`); `apps/web/next.config.ts` appends `NEXT_PUBLIC_S3_ORIGIN` to `img-src` and `connect-src`.

### 5.3 AI Assistant Controls (`apps/api/src/modules/ai/`)
- Restricted by `JwtAuthGuard`, `SubscriptionPlan.PREMIUM` check (`403` executed **before** rate-limit consumption), `aiChat` rate limit (`20` req / `15m`), `chatRequestSchema` (outer `{ messages }` `.strict()`: `1..30` messages with optional `id`, `1..20` text parts of `1..2000` chars, in `@siklo/shared-schemas`), `maxOutputTokens: 1024`, and `AbortSignal.timeout(25_000)`. Upstream `429` maps to `TooManyRequestsException(60)`; other failures map to `503 ServiceUnavailableException`.
- `AiToolRegistry` registers only `prepareGroupCreation` (`apps/api/src/modules/groups/ai/create-group.tool.ts`), which validates input with `createGroupSchema` and returns a non-mutating confirmation draft (`requiresConfirmation: true`).

---

## 6. Rate Limiting, Secrets & S3 Presigned Upload Infrastructure

### 6.1 Redis-Backed Rate Limiting with In-Memory Fallback
Canonical source: `apps/api/src/infrastructure/rate-limit/rate-limit.service.ts` (`13` config-driven `RATE_LIMIT_CONFIG` buckets pairing `RateLimiterRedis` with `rejectIfRedisNotReady: true` and `RateLimiterMemory` fallback):

| Bucket Key (`keyPrefix`) | Used By / Decorator | Keying Strategy | Quota / Window |
| --- | --- | --- | --- |
| `login` (`rl:auth:login`) | `POST /auth/signin` | `ip:<ip>:email:<email>` | `5` failed / `900s` (15m) |
| `loginIp` (`rl:auth:login-ip`) | `POST /auth/signin` | `ip:<ip>` | `20` failed / `900s` (15m) |
| `loginEmail` (`rl:auth:login-email`) | `POST /auth/signin` | `email:<email>` | `20` failed / `900s` (15m) |
| `signup` (`rl:users:signup`) | `POST /users` | `<req.ip>` | `5` / `3600s` (1h) |
| `passwordChange` (`rl:users:password`) | `PATCH /users/me/password` | `<userId>` | `5` / `900s` (15m) |
| `aiChat` (`rl:ai:chat`) | `POST /chat` (after `PREMIUM` check) | `<userId>` | `20` / `900s` (15m) |
| `auth-signout` (`rl:auth:signout`) | `POST /auth/signout` | `@RateLimitPolicy` (`request.ip ?? 'unknown'`) | `10` / `900s` (15m) |
| `group-write` (`rl:groups:write`) | `GroupsController` mutations | `@RateLimitPolicy` (`request.user?.sub`) | `20` / `900s` (15m) |
| `invite-write` (`rl:invites:create`) | `InvitesController` mutations | `@RateLimitPolicy` (`request.user?.sub`) | `20` / `900s` (15m) |
| `notification-write` (`rl:notifications:write`) | `NotificationsController` mutations | `@RateLimitPolicy` (`request.user?.sub`) | `60` / `900s` (15m) |
| `payment-write` (`rl:payments:write`) | `PaymentsController` mutations | `@RateLimitPolicy` (`request.user?.sub`) | `30` / `900s` (15m) |
| `profile-write` (`rl:users:profile`) | `PATCH /users/me/profile`, `/payment-accounts` | `@RateLimitPolicy` (`request.user?.sub`) | `10` / `900s` (15m) |
| `upload-write` (`rl:uploads:write`) | `POST /uploads/presign` | `@RateLimitPolicy` (`request.user?.sub`) | `30` / `900s` (15m) |

- Exceeded limits throw `TooManyRequestsException` (`429`) with `Retry-After` HTTP header and `retryAfterSeconds` JSON field.
- **Resilient Fallback Design:** `RedisService` uses `maxRetriesPerRequest: 2`, `enableOfflineQueue: false`, and `connectTimeout: 3000`. When Redis is unavailable or unready, `RateLimitService` logs a warning and enforces quotas using `RateLimiterMemory` rather than disabling throttling completely. Successful logins reset `login` (`ip:email`) and `loginEmail`, keeping `loginIp` intact against spray attacks.

### 6.2 Secrets & Environment Validation (`apps/api/src/configs/env.schema.ts`)
- Startup fails fast via `envSchema.parse(config)` in `AppModule`:
  - Required always: `DATABASE_URL` (URL), `DIRECT_URL` (URL), `JWT_ACCESS_TOKEN` (min 32 chars), `FRONTEND_URL` (URL), `REDIS_URL` (non-empty).
  - Optional with defaults: `NODE_ENV` (`development`), `PORT` (`3001`), `TRUST_PROXY` (`0..5`, default `0`).
  - Required when `NODE_ENV === 'production'`: `GOOGLE_GENERATIVE_AI_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET` (optional in `development`/`test`; trimmed empty strings normalized to `undefined`).

### 6.3 S3 Presigned Upload Infrastructure (`apps/api/src/infrastructure/s3/s3.service.ts` & `apps/api/src/modules/uploads/`) — **Active**
- `S3Service` (`@Global() S3Module`) configures `S3Client` with `requestChecksumCalculation: 'WHEN_REQUIRED'`, `300s` presigned `PUT`/`GET` URLs, 12-byte range header reads, and lazy `AWS_*` validation (throwing `503 ServiceUnavailableException` if invoked unconfigured). `UploadsModule` (`@Global()`) exposes `POST /uploads/presign` (`upload-write` rate limit) and enforces post-upload S3 object validation (`HeadObject` + magic bytes + invalid-object cleanup) before database writes.

---

## 7. Remaining Security Architecture Boundaries & Post-MVP Decisions

1. **Single 24h JWT Cookie Model Without Refresh Rotation or Per-Device Revocation:** Sessions use a single 24h (`expiresIn: '1d'`) HS256 JWT; `sessionVersion` increments log out all devices simultaneously.
2. **Private S3 Signed URL Caching:** Read endpoints sign stored S3 keys locally via HMAC-SHA256 (`300s` TTL) after peer redaction; avatars rotate query strings across polls until optional CDN/CloudFront caching is added later.
3. **Single-Node Socket.IO Adapter & Manual Account Recovery:** Horizontal scaling across multiple API instances will require `@socket.io/redis-adapter`; `/forgot-password` remains an intentional manual process via `support@siklo.ph` until transactional email (`BL-POST-002`) is added.
4. **Per-Node In-Memory Fallback Limits:** During a Redis outage, `RateLimiterMemory` protects each API instance independently rather than globally across replicas.
