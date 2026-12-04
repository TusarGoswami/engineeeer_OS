# EngineerOS — Unified Design System (`MASTER.md`)

> Synthesized via **UI/UX Pro Max** design intelligence (`Dark Mode Slate-Navy + Minimalism & Swiss Style + Developer IDE Precision`) calibrated specifically to EngineerOS's dual-theme brand identity, telemetry workflows, and WCAG 2.1/2.2 AA accessibility standards.

---

## 1. Design Direction & Product Identity

- **Product Category:** Unified Engineering Student Operating System (Academics, DSA/Monaco Coding Arena, GATE CBT Mocks, AI Tutor/Interviews, Proctored Assessments, Peer Mentorship, Digital Identity Card).
- **Primary Aesthetic:** **Minimalism & Swiss Engineering Precision** paired with **Developer IDE Telemetry**. Clean 1px structural borders, disciplined flat/elevated surface layering, crisp monospace numerical telemetry, zero gratuitous gradients or decorative AI templates.
- **Iconography Discipline:** Use crisp inline SVG icons (`lucide-react`) uniformly across navigation, status indicators, reactions, and metrics. Avoid raw emojis in functional controls or data labels.

---

## 2. Dual-Theme Color & Contrast System (WCAG AA >= 4.5:1)

All components consume semantic CSS variables (`index.css`) mapped into Tailwind utilities (`tailwind.config.js`). Raw hex literals in page/component classes must be avoided outside isolated media/canvas assets.

| Semantic Token | Light Theme (`:root`) | Dark Theme (`.dark`) | Purpose / Notes |
|---|---|---|---|
| `--bg-canvas` | `#F5F7F9` | `#101820` | Primary application viewport canvas |
| `--bg-sidebar` / `--bg-navbar` | `#FFFFFF` | `#141E28` | Persistent shell navigation chrome |
| `--bg-card` | `#FFFFFF` | `#1A2631` | Card & modal containers |
| `--bg-elevated` | `#F0F3F6` | `#243440` | Secondary pills, table headers, subtle containers |
| `--bg-input` | `#FFFFFF` | `#141E28` | Form inputs, selects, textareas |
| `--border-subtle` | `#E1E7ED` | `#30404D` | Default 1px structural borders & dividers |
| `--border-default` | `#CBD5E0` | `#3F5263` | Form field borders & hover boundaries |
| `--text-primary` | `#17212B` | `#F3F6F9` | Headings, active labels, KPI figures |
| `--text-body` | `#334150` | `#D2DCE6` | Long-form prose & instructions |
| `--text-secondary` | `#526070` | `#A1AFBD` | Metadata, helper text (>= 4.5:1 on card & elevated) |
| `--text-muted` | `#5D6B7A` | `#8D9EAE` | Muted placeholders & subtle captions (>= 4.5:1 AA) |
| `--color-brand` | `#EF6B22` | `#EF6B22` | Primary action fill, active borders, brand pulse |
| `--color-brand-hover` | `#D95814` | `#FF7F38` | Hover accent |
| `--color-brand-text` | `#B5430A` | `#F58342` | Accessible brand text & pill labels (>= 4.5:1) |
| `--color-compiler` | `#067A59` | `#3BD5A3` | Accessible emerald status ink (>= 4.5:1 on light & dark) |
| `--color-compiler-fill` | `#0B9C72` | `#10B981` | Solid progress bar / badge fills |
| `--color-signal` | `#B46307` | `#F5A623` | Warnings, review flags, medium highlights |
| `--color-fault` | `#C82333` | `#F26363` | Destructive actions & validation errors |

---

## 3. Typography Scale & Hierarchy

- **Display / Headings:** `'Manrope', 'Inter', system-ui, sans-serif` — tight tracking (`-0.015em` to `-0.025em`), bold weights (`600`–`800`).
- **UI Body & Forms:** `'Inter', system-ui, sans-serif` — comfortable body reading (`14px`–`16px`, line-height `1.5`–`1.65`), `>= 13px` labels.
- **Technical Data, Code & Telemetry:** `'JetBrains Mono', monospace` with `tabular-nums` on **every** score, timer, counter, rank, accuracy percentage, and progress value to prevent layout jitter.

---

## 4. Spacing, Layout & Responsive Grid Standards

- **Container Max Widths:** `max-w-7xl` for main workspaces & hubs; `max-w-6xl` for focused detail/settings flows; `max-w-[430px..480px]` for authentication cards.
- **Viewport Height:** Always use `min-h-dvh` instead of `min-h-screen` so mobile browser chrome never clips bottom composers or navigation.
- **Responsive Breakpoints:** `375px` (single column, safe-area bottom nav `>= 44px` hit target), `768px` (2-col split), `1024px` (persistent `w-64` sidebar + desktop dense grids), `1440px` (command center balance).
- **Tables & Overflow:** Wrap tables in `overflow-x-auto` (`Table` primitive); enforce `min-w-0` on flex/grid children holding truncated titles or URLs.

---

## 5. Component, Interaction & Accessibility Standards

1. **Modal & Drawer Dialogs (`Modal`, `Drawer`, `CommandPalette`, Mobile Drawer):**
   - `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`.
   - Trap keyboard `Tab` / `Shift+Tab` inside the open dialog, close on `Escape` or backdrop click, autofocus the first interactive control (or dialog container) on open, and **return focus to the opener element** on close.
2. **Forms (`Input`, `Select`, `Textarea`, Auth Forms):**
   - Reuse shared primitives (`Input`, `Select`, `Textarea`) across Auth & feature pages rather than custom local duplicates.
   - Always associate `<label htmlFor={id}>`, bind helper/error messages via `aria-describedby`, announce errors via `role="alert"` / `aria-invalid="true"`, include `required` visual indicators, and preserve `autoComplete` tokens.
3. **Clickable Cards & Rows (`Coding`, `Academics`, `Community`):**
   - Interactive containers triggered by click MUST support keyboard activation (`Enter` / `Space`, `role="button"`, `tabIndex={0}`, or semantic `<Link>`/`<button>`) and clear `focus-visible` outlines.
4. **Loading, Error & Empty States:**
   - Replace silent `catch {}` blocks on primary data fetches with recoverable `<ErrorState onRetry={...} />` views or explicit non-blocking banners; display structured `<Skeleton />` loaders instead of empty screen flashes.
5. **Restrained Motion & `prefers-reduced-motion`:**
   - Standard UI transitions `150ms`–`220ms`; exit shorter than enter; animate `transform` / `opacity` only; globally disable non-essential motion under `@media (prefers-reduced-motion: reduce)`.
6. **Global Resilience:**
   - Wrap the application root in a React `ErrorBoundary` so runtime exceptions render a clean recovery card instead of a white page.

