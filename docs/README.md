# Siklo Documentation Hub

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/api/**`, `apps/web/**`, `packages/shared-schemas/**`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `.github/workflows/ci.yml` |
| **Related Docs** | [PRD](./product/prd.md), [MVP Scope](./product/mvp-scope.md), [System Architecture](./architecture/architecture.md), [Realignment Backlog](./project-management/backlog.md) |

Welcome to the authoritative documentation suite for **Siklo** — a non-custodial **Paluwagan** (Filipino community savings and rotation) platform charging **0% platform cuts**.

> **Ground-Truth Baseline:** Every document in this suite is aligned with the live working tree on `master` (updated `2026-12-19` after Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure). Volatile counts and rule tables live in **one canonical owner doc** each (`db-schema.md`, `api-design.md`, `security.md`, `testing-strategy.md`) and are linked elsewhere instead of duplicated.

---

## Complete Documentation Index (18 Core Documents)

### 1. Product Strategy & Scope (`docs/product/`)
| Document | Scope & Contents |
| --- | --- |
| [Product Requirements Document (PRD)](./product/prd.md) | Vision, Paluwagan personas, 4-stage non-custodial financial lifecycle (`0%` platform cuts), maturity-labeled feature inventory, `SUBSCRIPTION_PLAN_LIMITS` / `GROUP_RULE_LIMITS`, `[TBD — Owner Decision Required]` KPIs, and anti-feature-creep policy. |
| [MVP Scope & Realignment Guardrails](./product/mvp-scope.md) | In-scope MVP boundaries, partial/hardening items, intentional manual workarounds (`/forgot-password` via `support@siklo.ph`, cash-first onboarding), deferred post-MVP parking lot, and MVP stabilization exit criteria. |

### 2. Requirements & Verification (`docs/requirements/`)
| Document | Scope & Contents |
| --- | --- |
| [Functional Requirements](./requirements/functional-requirements.md) | Traceable catalog of `59` functional requirements (`FR-AUTH-001`–`FR-MKT-008`) across all 10 feature domains with actors, triggers, Zod/service rules, code locations, and maturity status. |
| [Non-Functional Requirements](./requirements/non-functional-requirements.md) | Traceable catalog of `27` NFRs (`NFR-SEC-001`–`NFR-OPS-005`) explicitly separating verified implemented controls from `[TBD — Owner Decision Required]` SLAs/targets. |
| [Acceptance Criteria](./requirements/acceptance-criteria.md) | `86` Given/When/Then scenarios (`AC-FR-*` and `AC-NFR-*`) mapped 1-to-1 to every `FR-*` and `NFR-*` ID, plus a reusable AC verification template. |

### 3. Design & User Experience (`docs/design/`)
| Document | Scope & Contents |
| --- | --- |
| [User Flows & Route Inventory](./design/user-flow.md) | All `18` Next.js routes (`10` public + `8` `(protected)` routes with `useAuthGuard` and Axios 401 handling), `8` end-to-end Mermaid user journeys, and loading/empty/error state matrix. |
| [Design System](./design/design-system.md) | Light & Dark CSS tokens (`apps/web/src/app/globals.css`), `next/font/google` typography (`layout.tsx`), `siklo-*` utilities, Framer Motion & reduced-motion primitives, `@base-ui/react` / `shadcn/ui` components, and UI authoring standards. |

### 4. Architecture, API & Security (`docs/architecture/`)
| Document | Scope & Contents |
| --- | --- |
| [System Architecture](./architecture/architecture.md) | Monorepo layout (`apps/web`, `apps/api`, `packages/shared-schemas`), system context Mermaid diagram, exact package versions, all `11` active NestJS feature modules + `4` DB/infra modules, Docker/CI topology, and `ADR-001`–`ADR-010` traceability. |
| [System Design & Runtime Mechanics](./architecture/system-design.md) | Cycle/round scheduling math (`computeGroupCompletion`, `computeNextPayoutee`, `calculateRoundTargetDate`), 4-stage payment/payout state machines & UTC deadline penalty math, Socket.IO rooms, Redis + in-memory fallback rate limiting, AI tooling (`qwen3:4b`/`gemini-2.0-flash`), EXIF-stripped media handling, and `HttpExceptionFilter` tracing. |
| [Database Schema Reference](./architecture/db-schema.md) | Authoritative Prisma 7 + `@prisma/adapter-pg` pool reference covering `erDiagram`, all `8` models, `10` enums, indexes, `21` PostgreSQL `CHECK` constraints, `User.paymentAccounts` JSON shape, `7` cascading FKs, and `35` migrations. |
| [REST API & WebSocket Contract](./architecture/api-design.md) | Complete audit of active HTTP endpoints across `9` controllers (`S3Module` parked Post-MVP), `@siklo/shared-schemas` DTOs, `access_token` cookie contract, `100kb`/`8mb` (`4` routes) body limits, `TRUST_PROXY`, error envelopes, and Socket.IO events. |
| [Security Architecture](./architecture/security.md) | JWT + `sessionVersion` + WS `exp` model, RBAC/IDOR guards & peer redaction, CORS & Origin CSRF protection, API/Web CSP & security headers, magic-byte + EXIF-stripped payloads, `12` config-driven Redis + memory fallback rate-limit buckets, and parked S3 notes. |

### 5. Engineering Standards & Decisions (`docs/engineering/`)
| Document | Scope & Contents |
| --- | --- |
| [Coding Standard](./engineering/coding-standard.md) | Repo-verified rules from `AGENTS.md`, ESLint, and TypeScript configs: naming conventions, Next.js & NestJS SoC layers, `@siklo/shared-schemas` boundaries, Conventional Commits, and pre-merge checklist. |
| [Testing Strategy](./engineering/testing-strategy.md) | Canonical test inventory (`36/36` API unit suites / `175` tests, `8/8` `shared-schemas` suites / `21` tests, `1/1` E2E suite / `9` tests), CI coverage breakdown (`.github/workflows/ci.yml`), and Post-MVP testing plan. |
| [Architecture Decision Records (ADRs)](./engineering/decisions.md) | Evidence-based `ADR-001` through `ADR-010` documenting decisions encoded in the live codebase plus a blank ADR template for future changes. |

### 6. Project Management & Stabilization (`docs/project-management/`)
| Document | Scope & Contents |
| --- | --- |
| [Changelog](./project-management/changelog.md) | `[Unreleased]` entries covering Waves 1–4 (`2026-12-15`), Audit Phases 1–4 (`2026-12-16`), and Pre-Commit Gap Closure (`2026-12-19`), plus full commit milestone history (`2026-06-12`–`2026-12-11`, through HEAD `9ca6a7e`). |
| [Known Issues & Gaps](./project-management/known-issues.md) | Deduplicated register of resolved stabilization issues (`ISS-001`–`ISS-020`), covering Waves 1–4 and Pre-Commit Gap Closure. |
| [Realignment Backlog](./project-management/backlog.md) | Prioritized tasks (`BL-001`–`BL-018`) mapped 1-to-1 to `ISS-001`–`ISS-018` across P0–P3 plus the `BL-POST-001`–`BL-POST-005` Deferred Parking Lot. |

---

## Recommended Reading Order

### For Engineers Starting Stabilization Work
1. [MVP Scope & Realignment Guardrails](./product/mvp-scope.md) — understand intentional MVP boundaries and anti-feature-creep rules before touching code.
2. [System Architecture](./architecture/architecture.md) & [Architecture Decision Records](./engineering/decisions.md) — learn monorepo boundaries (`apps/web`, `apps/api`, `packages/shared-schemas`) and existing design trade-offs.
3. [Database Schema Reference](./architecture/db-schema.md) & [REST API & WebSocket Contract](./architecture/api-design.md) — verify canonical models, routes, guards, and events.
4. [Coding Standard](./engineering/coding-standard.md) & [Testing Strategy](./engineering/testing-strategy.md) — align with repo conventions and automated test baselines.
5. [Known Issues & Gaps](./project-management/known-issues.md) & [Realignment Backlog](./project-management/backlog.md) — pick up prioritized P0–P3 work items.

### For Product, Design & Security Review
1. [PRD](./product/prd.md) & [MVP Scope](./product/mvp-scope.md)
2. [Functional Requirements](./requirements/functional-requirements.md), [Non-Functional Requirements](./requirements/non-functional-requirements.md), & [Acceptance Criteria](./requirements/acceptance-criteria.md)
3. [User Flows](./design/user-flow.md) & [Design System](./design/design-system.md)
4. [Security Architecture](./architecture/security.md) & [Realignment Backlog](./project-management/backlog.md) (focus on `[TBD — Owner Decision Required]` owner sign-offs)
