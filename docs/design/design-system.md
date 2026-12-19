# Siklo — Design System

| Field | Value |
| --- | --- |
| **Status** | Active Baseline (Project Realignment) |
| **Last Verified** | 2026-12-19 |
| **Baseline** | Working tree on `master` (HEAD `9ca6a7e` + Waves 1–4, Audit Phases 1–4, and Pre-Commit Gap Closure) |
| **Source of Truth** | `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`, `apps/web/components.json`, `apps/web/package.json`, `apps/web/src/shared/motion/**`, `apps/web/src/shared/components/**`, `apps/web/src/shared/hooks/**`, `apps/web/src/shared/constants/navigation-motion.constants.ts`, `apps/web/src/shared/utils/switchThemeSmoothly.ts` |
| **Related Docs** | [User Flows & Route Inventory](./user-flow.md), [Coding Standard](../engineering/coding-standard.md), [PRD](../product/prd.md), [Non-Functional Requirements](../requirements/non-functional-requirements.md), [Known Issues & Gaps](../project-management/known-issues.md) |

---

## 1. Visual Identity & Architectural Principles

Siklo's UI system is built on **Tailwind CSS v4** (`@import "tailwindcss";`, `@import "tw-animate-css";`, `@import "shadcn/tailwind.css";`) and **`shadcn/ui` (`base-luma` style)** backed by **`@base-ui/react`** primitives (`apps/web/components.json`).

Core aesthetic characteristics verified directly in `apps/web/src/app/globals.css`:
1. **Warm Paper & Crisp Ledger Contrast:** Light mode pairs a warm alabaster canvas (`#f5f4ef`) and sunken warm stone (`#eae7df`) with elevated white ledger surfaces (`#ffffff`) and warm taupe borders (`#d9d6cc`). Dark mode shifts to deep maritime slate (`#0b1526`) with layered navy cards (`#122138`, `#182b47`).
2. **Navy Anchors + Teal Financial Action Accent:** Primary structural anchors use deep navy (`#0c1b2e`) with subtle teal spotlight/rim highlights (`OpticalSurface`), while actionable primary CTAs, focus rings, and active cycle progress use vibrant Philippine teal (`#0b7a70` light / `#14b8a6` dark), complemented by gold (`#c97a08` / `#f59e0b`) for Organizer/Premium indicators.
3. **Tight Architectural Geometry:** Rather than pill-shaped cards, Siklo standardizes on a crisp `0.375rem` (`6px`, `rounded-sm` / `--radius`) corner radius across buttons, cards, inputs, badges, and dialogs.
4. **Tabular Financial Precision:** All currency amounts, turn numbers, percentages, and dates enforce `font-variant-numeric: tabular-nums lining-nums` via `.siklo-metric` and `.siklo-tabular`.
5. **Respectful Motion:** Root-level `<MotionConfig reducedMotion="user">` plus explicit `useReducedMotion()` guards and CSS `@media (prefers-reduced-motion: reduce)` fallbacks ensure every animation degrades gracefully.

---

## 2. CSS Variable Tokens (Light & Dark)

Defined in `apps/web/src/app/globals.css` (`:root` lines `7–81`, `.dark` lines `83–156`) and exposed to Tailwind CSS v4 utilities via `@theme inline` (`lines 158–231`). Dark mode activates via `.dark` class selector (`@custom-variant dark (&:where(.dark, .dark *));`).

### 2.1 Brand Tokens

| CSS Variable | Tailwind Utility Mapping | Light (`:root`) | Dark (`.dark`) | Intended Usage |
| --- | --- | --- | --- | --- |
| `--brand-primary` | `--color-brand-primary` | `#0c1b2e` | `#f1f5f9` | Primary brand ink / light-mode dark surfaces |
| `--brand-accent` | `--color-brand-accent` | `#0b7a70` | `#14b8a6` | Primary CTAs, focus rings, active nav pills, progress fills |
| `--brand-accent-hover` | `--color-brand-accent-hover` | `#086159` | `#2dd4bf` | Hover state for `brand` buttons & links |
| `--brand-accent-soft` | `--color-brand-accent-soft` | `#e0f5f2` | `rgba(20, 184, 166, 0.14)` | Accent callout fills, active filter pills, subtle highlights |
| `--brand-accent-foreground` | `--color-brand-accent-foreground` | `#ffffff` | `#032220` | Text/icons rendered on `--brand-accent` backgrounds |
| `--brand-gold` | `--color-brand-gold` | `#c97a08` | `#f59e0b` | Organizer badges, `PREMIUM` badges, wisdom quote accent |
| `--brand-gold-soft` | `--color-brand-gold-soft` | `#fef3d6` | `rgba(245, 158, 11, 0.16)` | Soft gold pill backgrounds |

### 2.2 Surface, Elevation & Optical Highlight Tokens

| CSS Variable | Tailwind Utility Mapping | Light (`:root`) | Dark (`.dark`) | Intended Usage |
| --- | --- | --- | --- | --- |
| `--surface-elevated` | `--color-surface-elevated` | `#ffffff` | `#182b47` | Modals (`DialogContent`), popovers, toasts, dropdown menus |
| `--surface-sunken` | `--color-surface-sunken` | `#eae7df` | `#08101e` | Recessed containers, table/queue rails, section bands |
| `--surface-inverse` | `--color-surface-inverse` | `#0c1b2e` | `#07101f` | High-contrast anchor hero panels (`siklo-surface-anchor`), dark footer |
| `--surface-inverse-foreground` | `--color-surface-inverse-foreground` | `#f8fafc` | `#f1f5f9` | Primary text on inverse anchor surfaces |
| `--surface-inverse-muted` | `--color-surface-inverse-muted` | `#9eb0c7` | `#9eb0c7` | Secondary text on inverse anchor surfaces |
| `--surface-inverse-border` | `--color-surface-inverse-border` | `rgba(248, 250, 252, 0.14)` | `rgba(45, 212, 191, 0.22)` | Subtle borders/dividers inside inverse anchor panels |
| `--elevation-surface` | `--shadow-surface` | `0 1px 2px rgba(12, 27, 46, 0.04), 0 3px 10px -4px rgba(12, 27, 46, 0.05)` | `0 1px 2px rgba(2, 6, 16, 0.42), 0 6px 16px -8px rgba(2, 6, 16, 0.44)` | Sticky scrolled navbar, segmented theme active button |
| `--elevation-elevated` | `--shadow-elevated` | `0 14px 32px -14px rgba(12, 27, 46, 0.13), 0 2px 6px -2px rgba(12, 27, 46, 0.05)` | `0 18px 40px -16px rgba(2, 6, 16, 0.68), 0 3px 10px -2px rgba(2, 6, 16, 0.4)` | Dialogs, sheets, dropdown menus, auth cards |
| `--elevation-accent` | `--shadow-accent` | `inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 12px -4px rgba(12, 27, 46, 0.22), 0 1px 2px rgba(11, 122, 112, 0.18)` | `inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 6px 16px -6px rgba(2, 6, 16, 0.55), 0 1px 3px rgba(20, 184, 166, 0.16)` | Primary brand CTA buttons (`variant="brand"`, `GetStartedButton`) |
| `--optical-anchor-sheen` | *(CSS var only)* | `rgba(45, 212, 191, 0.13)` | `rgba(45, 212, 191, 0.15)` | `OpticalSurface tone="anchor"` pointer spotlight |
| `--optical-anchor-rim` | *(CSS var only)* | `rgba(94, 234, 212, 0.48)` | `rgba(94, 234, 212, 0.54)` | `OpticalSurface tone="anchor"` 1px masked border rim |
| `--optical-surface-sheen` | *(CSS var only)* | `rgba(11, 122, 112, 0.07)` | `rgba(20, 184, 166, 0.1)` | `OpticalSurface tone="surface"` pointer spotlight |
| `--optical-surface-rim` | *(CSS var only)* | `rgba(11, 122, 112, 0.36)` | `rgba(45, 212, 191, 0.42)` | `OpticalSurface tone="surface"` 1px masked border rim |

### 2.3 Semantic Status Tokens

| CSS Variable | Tailwind Utility Mapping | Light (`:root`) | Dark (`.dark`) | Intended Usage |
| --- | --- | --- | --- | --- |
| `--color-winner-payout` | `--color-winner-payout` | `#0b7a70` | `#2dd4bf` | Disbursed payout highlights, recipient turn metrics |
| `--color-winner-payout-bg` | `--color-winner-payout-bg` | `#d7f5f0` | `rgba(20, 184, 166, 0.16)` | Disbursed badge / banner surface |
| `--color-success` | `--color-success` | `#047857` | `#34d399` | Verified payments, confirmed payouts, completed cycles |
| `--color-success-bg` | `--color-success-bg` | `#d1fae5` | `rgba(16, 185, 129, 0.16)` | Success banners, badges, toast success surface |
| `--color-warning` | `--color-warning` | `#b45309` | `#fbbf24` | Pending review, overdue alerts, late penalties |
| `--color-warning-bg` | `--color-warning-bg` | `#fef3c7` | `rgba(245, 158, 11, 0.16)` | Warning banners & pending status badges |
| `--color-warning-border` | `--color-warning-border` | `#fcd34d` | Configured in `.dark` | Warning banner borders (`DigitalPayoutNoticeBanner`, `PayoutRecipientAccounts`) |
| `--color-danger` | `--color-danger` | `#dc2626` | `#f87171` | Rejected proofs, destructive actions, field validation errors |
| `--color-danger-bg` | `--color-danger-bg` | `#fee2e2` | `rgba(248, 113, 113, 0.16)` | Danger banners, error toast fill, rejected cards |
| `--color-danger-border` | `--color-danger-border` | `#fca5a5` | `rgba(248, 113, 113, 0.42)` | Danger/error borders |

### 2.4 Core Neutral, shadcn/ui, Chart & Sidebar Tokens

| Category | CSS Variable | Light (`:root`) | Dark (`.dark`) |
| --- | --- | --- | --- |
| **Canvas & Ink** | `--background` / `--foreground` | `#f5f4ef` / `#0c1b2e` | `#0b1526` / `#f1f5f9` |
| **Card & Popover** | `--card` / `--card-foreground` | `#ffffff` / `#0c1b2e` | `#122138` / `#f1f5f9` |
| | `--popover` / `--popover-foreground` | `#ffffff` / `#0c1b2e` | `#182b47` / `#f1f5f9` |
| **Primary / Secondary** | `--primary` / `--primary-foreground` | `#0c1b2e` / `#f8fafc` | `#f1f5f9` / `#0b1526` |
| | `--secondary` / `--secondary-foreground` | `#eae7df` / `#0c1b2e` | `#1b2f4d` / `#e2e8f0` |
| **Muted / Accent** | `--muted` / `--muted-foreground` | `#eeece4` / `#475569` | `#162842` / `#b6c4d8` |
| | `--accent` / `--accent-foreground` | `#e0f5f2` / `#085f58` | `rgba(20, 184, 166, 0.16)` / `#5eead4` |
| **Destructive & Borders** | `--destructive` / `--border` / `--input` / `--ring` | `#dc2626` / `#d9d6cc` / `#cfcbb8` / `#0b7a70` | `#dc2626` / `#233858` / `#2b446a` / `#14b8a6` |
| **Neutrals (`--neutral-*`)** | `--neutral-subtext` | `#475569` | `#b6c4d8` |
| | `--neutral-border` / `--neutral-border-strong` | `#d9d6cc` / `#bfbab0` | `#233858` / `#324e78` |
| | `--neutral-table-stripe` | `#eeece4` | `#162842` |
| **Charts** | `--chart-1` .. `--chart-5` | `#0b7a70`, `#0c1b2e`, `#c97a08`, `#047857`, `#dc2626` | `#14b8a6`, `#2dd4bf`, `#fbbf24`, `#34d399`, `#f87171` |
| **Sidebar** | `--sidebar` / `--sidebar-foreground` | `#eeece4` / `#0c1b2e` | `#0e1a2e` / `#f1f5f9` |
| | `--sidebar-primary` / `--sidebar-primary-foreground` | `#0b7a70` / `#ffffff` | `#14b8a6` / `#032220` |
| | `--sidebar-accent` / `--sidebar-accent-foreground` | `#e2dfd5` / `#0c1b2e` | `rgba(20, 184, 166, 0.12)` / `#f1f5f9` |
| | `--sidebar-border` / `--sidebar-ring` | `#d9d6cc` / `#0b7a70` | `#203554` / `#14b8a6` |

### 2.5 Theme Provider & Smooth View Transitions

- `ThemeProvider` (`apps/web/src/shared/providers/ThemeProvider.tsx`) configures `next-themes` with `attribute="class"`, `defaultTheme="system"`, `enableSystem`, and `disableTransitionOnChange`.
- `switchThemeSmoothly` (`apps/web/src/shared/utils/switchThemeSmoothly.ts`) wraps `setTheme` in `document.startViewTransition` (`data-theme-transition="true"` on `<html>`), triggering `@keyframes siklo-theme-reveal` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`) unless `prefers-reduced-motion: reduce` matches or View Transitions API is unsupported.

---

## 3. Typography & Font Loading

### 3.1 Font Stack (`apps/web/src/app/layout.tsx` & `globals.css`)

| Role | `next/font/google` Import | Weights Loaded | CSS Variable (`<html>`) | `@theme inline` Fallback Stack |
| --- | --- | --- | --- | --- |
| **Body / UI (`font-sans`)** | `Plus_Jakarta_Sans` (`subsets: ["latin"]`, `display: "swap"`) | `400`, `500`, `600`, `700`, `800` | `--font-plus-jakarta` | `var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif` |
| **Headings (`font-heading`)** | `Bricolage_Grotesque` (`subsets: ["latin"]`, `display: "swap"`) | `600`, `700`, `800` | `--font-bricolage` | `var(--font-bricolage), var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif` |
| **Monospace (`font-mono`)** | `JetBrains_Mono` (`subsets: ["latin"]`, `display: "swap"`) | `400`, `500`, `600` | `--font-jetbrains-mono` | `var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace` |

### 3.2 Typographic Utility Classes & Base Rules (`globals.css`)

| Class / Rule | Properties | Typical Usage |
| --- | --- | --- |
| `.siklo-display` | `font-family: var(--font-heading)`, `font-weight: 800`, `letter-spacing: -0.025em`, `line-height: 1.08`, `text-wrap: balance` | Hero H1s, page titles, `DialogTitle`, major card headings |
| `.siklo-metric` | `font-family: var(--font-sans)`, `font-weight: 800`, `font-variant-numeric: tabular-nums lining-nums`, `letter-spacing: -0.025em`, `line-height: 1.05` | Currency totals, KPI numbers, payout pools |
| `.siklo-currency` | `font-family: var(--font-sans)`, `font-size: 0.78em`, `font-weight: 700`, `margin-right: 0.06em`, `vertical-align: 0.05em` | Philippine Peso sign (`₱`) paired with `.siklo-metric` or `OdometerNumber` |
| `.siklo-label` | `font-size: 0.75rem`, `font-weight: 700`, `letter-spacing: 0.06em`, `text-transform: uppercase`, `line-height: 1.3` | Eyebrow labels, sidebar section headers, metric sub-headers |
| `.siklo-prose` | `max-width: 65ch`, `line-height: 1.65`, `text-wrap: pretty` | Long-form legal/guide prose blocks |
| `.siklo-tabular` | `font-variant-numeric: tabular-nums lining-nums` | Counts, dates, phone numbers, turn indices, reference IDs |
| **Base Typography** | `h1, h2, h3, h4 { text-wrap: balance }`, `p { text-wrap: pretty }`, `body { antialiased; text-rendering: optimizeLegibility }` | Applied globally via `@layer base` |

---

## 4. Radii, Surfaces, Progress & Global Base Rules

### 4.1 Radius Scale (`@theme inline`)

| Token | Value | Notes |
| --- | --- | --- |
| `--radius` / `--radius-sm` | `0.375rem` (`6px`) | **Standard Siklo radius** used on virtually all cards, buttons, inputs, modals, and badges (`rounded-sm`). |
| `--radius-md` | `0.5rem` (`8px`) | Defined in `@theme inline` |
| `--radius-lg` | `0.75rem` (`12px`) | Defined in `@theme inline` |
| `--radius-xl` .. `--radius-4xl` | `1rem`, `1.25rem`, `1.5rem`, `1.75rem` | Defined in `@theme inline` |

### 4.2 Surface & Component Utility Classes (`@layer components` / `@layer utilities`)

| Class | Styling Definition | Purpose |
| --- | --- | --- |
| `.siklo-surface` | `background-color: var(--card); border: 1px solid var(--neutral-border); border-radius: var(--radius-sm);` | Standard bordered card container |
| `.siklo-surface-sunken` | `background-color: var(--surface-sunken); border: 1px solid color-mix(in srgb, var(--neutral-border) 75%, transparent); border-radius: var(--radius-sm);` | Recessed callout / secondary breakdown container |
| `.siklo-surface-elevated` | `background-color: var(--surface-elevated); box-shadow: var(--elevation-elevated); border-radius: var(--radius-sm);` (+ `1px solid var(--neutral-border)` in `.dark`) | Elevated floating cards, dropdown menus, dialogs |
| `.siklo-surface-anchor` | `background-color: var(--surface-inverse);` + top-left radial teal gradient (`rgba(20, 184, 166, 0.11)` light / `0.13` dark); `color: var(--surface-inverse-foreground);` | Dark hero/KPI/auth-panel/group-header anchor cards |
| `.siklo-surface-accent` | `background-color: var(--brand-accent-soft); border: 1px solid color-mix(in srgb, var(--brand-accent) 22%, transparent); border-radius: var(--radius-sm);` | Highlighted breakdown panels (e.g., `PaymentSummaryBreakdown`, `TurnDetailMetrics`) |
| `.siklo-progress` | Native `<progress>` reset with `var(--surface-sunken)` track and `var(--brand-accent)` fill (`380ms cubic-bezier(0.16, 1, 0.3, 1)` width transition); `.siklo-progress-warning` switches fill to `var(--color-warning)` | Group member & fee progress bars |
| `.siklo-shimmer` | `background-color: var(--surface-sunken)` with sweeping `::after` gradient (`siklo-shimmer 1.45s` infinite) | Used exclusively by `Skeleton` component |
| `.siklo-spin-arc` | `siklo-spin-arc 0.9s linear infinite` | Used by `SikloSpinner` |
| `.siklo-progress-sweep` | `siklo-progress-sweep 1.25s cubic-bezier(0.4, 0, 0.2, 1) infinite` | Indeterminate bar inside full-screen `Loader` |
| `.siklo-ripple` | `siklo-ripple 380ms cubic-bezier(0.16, 1, 0.3, 1) forwards` | Pointer press ripple inside `PressRippleLayer` |
| `.siklo-error-shake` | `siklo-error-shake 320ms cubic-bezier(0.36, 0.07, 0.19, 0.97)` | Horizontal shake (`±4px`, `±2.5px`) triggered by `useErrorShake` |
| `.no-scrollbar` | Hides native scrollbars across WebKit, Firefox, IE/Edge | Sidebars, queues, scrollable modals |

### 4.3 Global Focus, Selection & Scrollbar Rules (`@layer base`)

- **Focus-Visible Contract:** Suppresses mouse-click outlines (`*:focus:not(:focus-visible)`) and enforces `outline: 2px solid var(--brand-accent); outline-offset: 2px;` on `*:focus-visible`.
- **Caret & Selection:** `input, textarea { caret-color: var(--brand-accent); }`, `::selection` tinted at `22%` `--brand-accent`.
- **Scroll Behavior:** `scroll-behavior: smooth` and `scroll-margin-top: 5rem` on `section[id], [data-scroll-anchor]` inside `@media (prefers-reduced-motion: no-preference)`.

---

## 5. Motion System & Reduced-Motion Contract

### 5.1 Motion Provider & Timing Tokens (`apps/web/src/shared/motion/sikloMotion.ts`)

`RootLayout` wraps the entire app in `<MotionProvider>` (`<MotionConfig reducedMotion="user" transition={SIKLO_TRANSITION.base}>`).

| Token | Definition | Usage |
| --- | --- | --- |
| `SIKLO_EASE` | `[0.16, 1, 0.3, 1]` | Standard deceleration curve for entrances, reveals, drawers |
| `SIKLO_EASE_EXIT` | `[0.4, 0, 1, 1]` | Acceleration curve for exits |
| `SIKLO_TRANSITION.instant` | `duration: 0.12`, `SIKLO_EASE` | Subtle tap scales & reduced-motion fallback |
| `SIKLO_TRANSITION.fast` | `duration: 0.16`, `SIKLO_EASE` | List items, notification items, action labels |
| `SIKLO_TRANSITION.base` | `duration: 0.24`, `SIKLO_EASE` | Default `MotionConfig` transition |
| `SIKLO_TRANSITION.exit` | `duration: 0.16`, `SIKLO_EASE_EXIT` | Fast exits |
| `SIKLO_TRANSITION.overlay` | `duration: 0.30`, `SIKLO_EASE` | Overlay fade |
| `SIKLO_TRANSITION.reveal` | `duration: 0.42`, `SIKLO_EASE` | Scroll-triggered section reveals |
| `SIKLO_SPRING.tabs` | `stiffness: 460, damping: 38, mass: 0.85` | Shared-layout active pill indicators (`MotionTabIndicator`) |
| `SIKLO_SPRING.sheet` | `stiffness: 380, damping: 36, mass: 0.9` | Right sheets (`NotificationSheet`, `ProfileEditSheet`) & left drawer (`SidebarMobileDrawer`) |
| `SIKLO_SPRING.snappy` | `stiffness: 520, damping: 40, mass: 0.8` | Checkmark pops (`OrganizerParticipationOption`, `GroupPaymentMethodSelector`, `PaymentMethodSelector`) |
| `SIKLO_VIEWPORT` | `{ once: true, amount: 0.12, margin: "0px 0px -32px 0px" }` | Scroll-in viewport threshold |
| `SIKLO_TAP_SUBTLE` | `{ scale: 0.985, transition: SIKLO_TRANSITION.instant }` | Tap feedback (`GetStartedButton`) |

### 5.2 Exported Motion Primitives (`apps/web/src/shared/motion/`)

| Component / Variant | Purpose | Reduced-Motion Behavior |
| --- | --- | --- |
| `RevealSection` | Below-the-fold scroll entrance (`y=12 -> 0`) | Sets `y = 0` and shortens duration to `0.16s` |
| `MotionTabIndicator` | Shared-element `layoutId` pill transition for tabs, nav items, and turn selection | Switches from `SIKLO_SPRING.tabs` to `SIKLO_TRANSITION.instant` |
| `MotionPanelSwap` | `AnimatePresence mode="wait"` content cross-fade + `6px` vertical nudge | Sets vertical offset to `0` and duration to `0.12s` |
| `MotionCollapse` | Animated accordion/conditional height expansion (`sikloCollapseVariants`) | Uses `0.12s`/`0.14s` reduced variants |
| `StaggerReveal` / `StaggerRevealItem` | Staggers children (`staggerChildren: 0.045, delayChildren: 0.02`, `y: 10 -> 0`) | Renders plain `<div>` wrappers with zero stagger/offset |
| `RouteTransition` | Page transition wrapper (`scope="root"` collapses all `(protected)` subroutes under `__protected__` key so workspace layout never remounts; `scope="workspace"` animates inner content) | `yOffset = 0`, `duration = 0.12s` |
| `RouteProgressBar` | Top fixed `2px` bar driven by `useRouteProgress` (`ROUTE_PROGRESS_INITIAL=0.24`, `MID=0.58 @ 160ms`, `CAP=0.84 @ 460ms`, `FAILSAFE=6000ms`) | Returns `null` |
| `ScrollProgressBar` | Scroll-linked `useScroll` + `useSpring` `2px` bar under `Navbar` | Returns `null` |

In CSS (`globals.css:305-324`), `@media (prefers-reduced-motion: reduce)` forces `scroll-behavior: auto`, disables view transition animations, sets `.siklo-progress` transitions to `0.01ms`, and applies `animation: none !important` on `.siklo-shimmer::after`, `.siklo-spin-arc`, `.siklo-progress-sweep`, `.siklo-ripple`, and `.siklo-error-shake`.

---

## 6. Component Architecture & Shared Inventory

### 6.1 Base Primitives & Third-Party UI Stack (`apps/web/package.json` & `components.json`)

- **UI Primitive Layer:** `@base-ui/react` (`^1.6.0`), `shadcn` (`^4.12.0`, `style: "base-luma"`), `class-variance-authority` (`^0.7.1`), `clsx` + `tailwind-merge` via `cn()` (`apps/web/src/shared/lib/utils.ts`).
- **Icons:** `lucide-react` (`^1.17.0`).
- **Toasts:** `sonner` (`^2.0.7`) mounted globally in `apps/web/src/app/layout.tsx` (`position="bottom-right"`, `richColors`, `closeButton`) styled with `rounded-sm`, `bg-surface-elevated`, `shadow-elevated`, and semantic `success` / `error` classes.

### 6.2 Shared UI & Form Components (`apps/web/src/shared/components/`)

| Module | Components & Exports | Verified Capabilities & Variants |
| --- | --- | --- |
| `ui/button.tsx` | `Button`, `buttonVariants` | `@base-ui/react/button` + `cva`. **Variants:** `default`, `brand`, `outline`, `secondary`, `ghost`, `destructive`, `link`. **Sizes:** `default` (`h-10`), `xs` (`h-7`), `sm` (`h-9`), `lg` (`h-11`), `icon` (`size-9`), `icon-xs` (`size-7`), `icon-sm` (`size-8`), `icon-lg` (`size-10`). Automatically attaches `PressRippleLayer` (`tone="accent"` for outline/ghost/secondary, `"light"` otherwise; disabled for `link`). |
| `ui/dialog.tsx` | `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` | `@base-ui/react/dialog` wrapper with backdrop blur, `max-h-[calc(100dvh-2rem)]`, `rounded-sm`, `shadow-elevated`, optional close button (`showCloseButton`). |
| `inputs/` | `FormFieldShell`, `useFormInputField`, `getFormInputClassName`, `FormInput` (`Input`), `FormPasswordInput` (`PasswordInput`), `FormContactNumberInput` (`ContactNumberInput`) | Unified `h-11` input shell with optional left icon, RHF `register` + error lookup, `useErrorShake` on invalid transitions, `FormFieldError` (`role="alert"`), eye visibility toggle on `FormPasswordInput`, and `siklo-tabular` formatting on `FormContactNumberInput`. |
| `feedback/` | `ActionStateLabel`, `FormFieldError`, `PressRippleLayer` | Animated `idle` / `loading` / `success` button label transitions (`SikloSpinner` + `Check`), animated error messages, and pointer ripple pool (`MAX_ACTIVE_RIPPLES = 2`). |
| `overdrive/` | `OpticalSurface`, `OdometerNumber`, `CycleProgressRing` | **OpticalSurface:** container-scoped pointer spotlight & 1px masked border rim (`tone: "anchor" | "surface" | "gold"`, no global `window` scroll/resize listeners). **OdometerNumber:** CSS `tabular-nums` currency formatter (`Intl.NumberFormat("en-PH")`, `siklo-currency` `₱` styling). **CycleProgressRing:** SVG `role="progressbar"` with gradient stroke and optional segment tick marks (`2..24`). (`PerspectiveStage` was removed.) |
| `support/` | `SupportContactCard` | Shared support contact card used by both `/assistance` (`DashboardSupportAssistance`) and `/help` (`HelpSection`). |
| `delight/` | `CopyMicroButton`, `CycleMilestoneSeal`, `EmptyCycleMotif`, `PayoutCelebrationAccent` | **CopyMicroButton:** animated copy-to-checkmark micro-button (`variant: "accent" | "subtle" | "ghost" | "inverse"`, `size: "xs" | "sm"`, `aria-live="polite"` status). **CycleMilestoneSeal:** animated SVG milestone seal (`tone: "teal" | "success" | "accent" | "gold"`, `variant: "complete" | "check"`). **EmptyCycleMotif:** custom vector illustrations (`variant: "circle" | "invites" | "ledger" | "caught-up"`). **PayoutCelebrationAccent:** milestone banner card (`surface: "anchor" | "success" | "subtle"`). |
| `loader/` | `Loader`, `SikloSpinner`, `Skeleton` | Fullscreen blurred overlay (`z-[99999]`), rotating square-cap SVG arc (`xs | sm | md | lg`, `accent | current | inverse`), and `.siklo-shimmer` block. |
| `avatar/` | `UserAvatar`, `DefaultAvatarArt` | Displays unoptimized `next/image` avatar with error fallback to `DefaultAvatarArt` SVG (`size: "xs" | "sm" | "md" | "lg" | "xl"`). (Unused `seed` prop was removed.) |
| `theme/` | `ThemeToggle` | 3 variants (`icon`, `full`, `segmented`) calling `switchThemeSmoothly`, with hydration-safe `useSyncExternalStore` placeholder. |
| `buttons/` | `GetStartedButton` | `brand` CTA link/button (`size: "sm" | "md" | "lg"`, `SIKLO_TAP_SUBTLE`), defaults to `href="/signin"`. |
| `nav/` & `footer/` | `Navbar`, `DesktopNavigation`, `MobileNavigation`, `Footer` | Sticky transparent-to-solid public header with `ScrollProgressBar`, dropdown submenus, mobile collapse drawer, and 3-column `Footer`. |
| `workflow/` | `FinancialLifecycleSection`, `FinancialLifecycleStageCard` | Reusable 4-stage Non-Custodial Financial Lifecycle presenter backed by `FINANCIAL_LIFECYCLE_STAGES` and `NON_CUSTODIAL_BOUNDARY`. |

---

## 7. Authoring Guidelines & Known Inconsistencies to Avoid

### 7.1 Mandatory Rules for Adding or Modifying Components

1. **Always Use Semantic CSS Variables:** Never hardcode hex values in feature components; use token classes (`bg-card`, `text-foreground`, `text-neutral-subtext`, `border-neutral-border`, `bg-brand-accent`, `text-success`, `text-warning`, `text-danger`) so Light and Dark modes stay synchronized.
2. **Preserve `rounded-sm` Geometry & Tabular Numbers:** Match Siklo's `0.375rem` radius (`rounded-sm`) and apply `siklo-tabular` or `siklo-metric` to all monetary values, counters, dates, and turn numbers.
3. **Prefer Canonical Primitives Over Custom Markup:**
   - Use `Button` (`apps/web/src/shared/components/ui/button.tsx`) instead of raw `<button>` elements for standard action buttons.
   - Use `Dialog` (`apps/web/src/shared/components/ui/dialog.tsx`) for all centered modals instead of hand-rolled `fixed inset-0` overlays.
   - Use `FormInput` / `FormPasswordInput` / `FormContactNumberInput` (`FormFieldShell`) for form inputs so labels, icons, `useErrorShake`, `FormFieldError`, and `aria-invalid` remain uniform.
   - Use `SIKLO_*` tokens and primitives from `@/shared/motion` rather than ad-hoc Framer Motion durations or easing curves, and always preserve reduced-motion parity.
4. **Follow Naming & Folder Conventions:** Shared domain-agnostic UI goes in `apps/web/src/shared/components/<category>/`; domain-specific UI stays in `apps/web/src/features/<feature>/components/` with PascalCase component filenames (`ComponentName.tsx`).

### 7.2 Remaining Minor Design-System Deviations (Deferred Polish)

Earlier gaps (`--color-warning-border`, non-Dialog modals, unused `UserAvatar` `seed`, unwired `onOpenPay`) have been resolved. Minor optional polish items still present in existing feature components:
- **Raw Inputs Bypassing `FormFieldShell`:** `EditGroupBasicsFields.tsx`, `EditGroupPaymentFields.tsx`, `PaymentSubmissionModal.tsx`, `PaymentRejectionReasonModal.tsx`, `DisbursePayoutModal.tsx`, `ConfirmPayoutReceiptModal.tsx`, `GroupAnnouncementDialog.tsx`, and `OrganizerInviteSection.tsx` still render raw `<input>`/`<textarea>` tags instead of `FormFieldShell`.
- **Raw Buttons in `AvatarCropModal.tsx`:** Uses raw `<button>` tags instead of shared `Button`.

---

## 8. Missing Design Standards & Owner Decisions

- **WCAG Accessibility Target Level:** `[TBD — Owner Decision Required]` *(Observed: `:focus-visible` accent ring, `aria-label`/`aria-live`/`aria-invalid` attributes on shared primitives, and full `prefers-reduced-motion` handling; formal contrast-ratio sign-off and WCAG AA/AAA compliance target have not been established).*
- **Supported Breakpoints & Browser Matrix:** `[TBD — Owner Decision Required]` *(Observed: responsive Tailwind layout targeting mobile `< 768px` and desktop `>= 768px` (`md`)/`xl`; exact min-width mobile device and browser version targets are unrecorded).*
- **Dynamic vs. Static Fallback Avatar Policy:** `[TBD — Owner Decision Required]` *(Observed: `UserAvatar` renders static `DefaultAvatarArt` SVG).*
