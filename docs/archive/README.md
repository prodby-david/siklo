# Siklo Documentation Hub

| Field | Value |
| --- | --- |
| **Status** | Active Blueprint |
| **Last Verified** | 2026-12-19 |
| **Source of Truth** | `apps/api/**`, `apps/web/**`, `packages/shared-schemas/**`, `docker-compose.yaml`, `docker-compose.prod.yaml`, `.github/workflows/ci.yml` |
| **Related Docs** | [PRD](./product/prd.md), [MVP Scope](./product/mvp-scope.md), [System Architecture](./architecture/architecture.md), [Backlog](./project-management/backlog.md) |

Welcome to the project blueprint for **Siklo** — a non-custodial **Paluwagan** (Filipino community savings and rotation) platform charging **0% platform cuts**.

> **Single-Owner Rule:** Volatile counts and rule tables live in **one canonical doc** each (`db-schema.md`, `api-design.md`, `security.md`, `testing-strategy.md`) and are linked elsewhere instead of duplicated. This suite reflects what exists in the repository today plus the short list of remaining gaps before starting next features.

---

## Complete Documentation Index (19 Core Documents)

### 1. Product Strategy & Scope (`docs/product/`)
| Document | Scope & Contents |
| --- | --- |
| [Product Requirements Document (PRD)](./product/prd.md) | Vision, Paluwagan personas, 4-stage non-custodial financial lifecycle (`0%` platform cuts), maturity-labeled feature inventory, `SUBSCRIPTION_PLAN_LIMITS` / `GROUP_RULE_LIMITS`, and post-MVP boundaries. |
| [MVP Scope & Realignment Guardrails](./product/mvp-scope.md) | In-scope MVP boundaries, partial/hardening items, intentional manual workarounds (`/forgot-password` via `support@siklo.ph`, cash-first onboarding), deferred post-MVP parking lot, and MVP stabilization exit criteria. |

### 2. Requirements & Verification (`docs/requirements/`)
| Document | Scope & Contents |
| --- | --- |
| [Functional Requirements](./requirements/functional-requirements.md) | Traceable catalog of `59` functional requirements (`FR-AUTH-001`–`FR-MKT-008`) across all 10 feature domains with actors, triggers, Zod/service rules, code locations, and maturity status. |
| [Non-Functional Requirements](./requirements/non-functional-requirements.md) | Traceable catalog of `27` NFRs (`NFR-SEC-001`–`NFR-OPS-005`) focused on verified controls and real current limitations. |
| [Acceptance Criteria](./requirements/acceptance-criteria.md) | `86` Given/When/Then scenarios (`AC-FR-*` and `AC-NFR-*`) mapped 1-to-1 to every `FR-*` and `NFR-*` ID, plus a reusable AC verification template. |

### 3. Design & User Experience (`docs/design/`)
| Document | Scope & Contents |
| --- | --- |
| [User Flows & Route Inventory](./design/user-flow.md) | All `18` Next.js routes (`10` public + `8` `(protected)` routes with `useAuthGuard` and Axios 401 handling), `8` end-to-end Mermaid user journeys, and loading/empty/error state matrix. |
| [Design System](./design/design-system.md) | Light & Dark CSS tokens (`apps/web/src/app/globals.css`), `next/font/google` typography (`layout.tsx`), `siklo-*` utilities, Framer Motion & reduced-motion primitives, `@base-ui/react` / `shadcn/ui` components, and UI authoring standards. |

### 4. Architecture, API & Security (`docs/architecture/`)
| Document | Scope & Contents |
| --- | --- |
| [System Architecture](./architecture/architecture.md) | Monorepo layout (`apps/web`, `apps/api`, `packages/shared-schemas`), system context Mermaid diagram, exact package versions, all `12` active NestJS feature modules + `4` DB/infra modules, Docker/CI topology, and `ADR-001`–`ADR-010` traceability. |
| [System Design & Runtime Mechanics](./architecture/system-design.md) | Cycle/round scheduling math (`computeGroupCompletion`, `computeNextPayoutee`, `calculateRoundTargetDate`), 4-stage payment/payout state machines & UTC deadline penalty math, Socket.IO rooms, Redis + in-memory fallback rate limiting, AI tooling (`qwen3:4b`/`gemini-2.0-flash`), EXIF-stripped S3 media handling, and `HttpExceptionFilter` tracing. |
| [Database Schema Reference](./architecture/db-schema.md) | Authoritative Prisma 7 + `@prisma/adapter-pg` pool reference covering `erDiagram`, all `8` models, `10` enums, indexes, `21` PostgreSQL `CHECK` constraints, `User.paymentAccounts` JSON shape, `7` cascading FKs, and `36` migrations. |
| [REST API & WebSocket Contract](./architecture/api-design.md) | Complete audit of active HTTP endpoints across `10` controllers (`35` routes including `POST /uploads/presign`), `@siklo/shared-schemas` DTOs, `access_token` cookie contract, uniform `100kb` JSON limits, `TRUST_PROXY`, error envelopes, and Socket.IO events. |
| [Security Architecture](./architecture/security.md) | JWT + `sessionVersion` + WS `exp` model, RBAC/IDOR guards & peer redaction, CORS & Origin CSRF protection, API/Web CSP (`NEXT_PUBLIC_S3_ORIGIN`) & security headers, S3 magic-byte + EXIF-stripped uploads, and `13` config-driven Redis + memory fallback rate-limit buckets. |

### 5. Engineering Standards & Decisions (`docs/engineering/`)
| Document | Scope & Contents |
| --- | --- |
| [Coding Standard](./engineering/coding-standard.md) | Repo-verified rules from `AGENTS.md`, ESLint, and TypeScript configs: naming conventions, Next.js & NestJS SoC layers, `@siklo/shared-schemas` boundaries, Conventional Commits, and pre-merge checklist. |
| [Testing Strategy](./engineering/testing-strategy.md) | Canonical test inventory (`37` API unit suites / `190` tests, `8` `describe` suites / `23` tests in `1` `shared-schemas` file, `1` E2E suite / `10` tests), CI coverage breakdown (`.github/workflows/ci.yml`), and remaining testing gaps. |
| [Architecture Decision Records (ADRs)](./engineering/decisions.md) | Evidence-based `ADR-001` through `ADR-010` documenting decisions encoded in the live codebase plus a blank ADR template for future changes. |

### 6. Project Management & Stabilization (`docs/project-management/`)
| Document | Scope & Contents |
| --- | --- |
| [Changelog](./project-management/changelog.md) | Current realignment commits (`385161e`–`3284b29`) plus commit milestone history (`2026-06-12`–`2026-12-11`, through `9ca6a7e`). |
| [Known Issues & Gaps](./project-management/known-issues.md) | Real open gaps remaining in the app plus a compact archive of resolved stabilization issues (`ISS-001`–`ISS-020`). |
| [Product Backlog](./project-management/product-backlog.md) | Feature-tracking board aligned to MVP & Post-MVP: done capabilities, open cleanup/polish, un-bundled `BL-POST-*` features, manual processes, and out-of-scope/removed items. |
| [Backlog](./project-management/backlog.md) | Realignment archive (`BL-001`–`BL-020`), open technical gaps, and linked `BL-POST-001`–`BL-POST-005` summary. |

---

## Recommended Reading Order

1. **How the app works & scope:** [PRD](./product/prd.md) & [MVP Scope](./product/mvp-scope.md)
2. **Where the code lives:** [System Architecture](./architecture/architecture.md), [Database Schema](./architecture/db-schema.md), [REST API & WebSocket Contract](./architecture/api-design.md), [Security Architecture](./architecture/security.md), & [ADRs](./engineering/decisions.md)
3. **Screens & conventions:** [User Flows](./design/user-flow.md), [Design System](./design/design-system.md), [Coding Standard](./engineering/coding-standard.md), & [Testing Strategy](./engineering/testing-strategy.md)
4. **Remaining gaps & next features:** [Product Backlog](./project-management/product-backlog.md), [Known Issues & Gaps](./project-management/known-issues.md), & [Backlog](./project-management/backlog.md)
