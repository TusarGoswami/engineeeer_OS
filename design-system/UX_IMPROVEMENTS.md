# EngineerOS — UX Improvements & User Journey Refinements

This document summarizes user-journey friction, accessibility gaps, consistency defects, and workflow enhancements addressed across Phases 1 and 2, grounded in codebase inspection and Chrome multi-viewport testing (`1440×900`, `1366×768`, `768×1024`, `390×844`, `360×800`).

---

## 1. Navigation, Shell & Cross-Cutting Accessibility

- **Keyboard Focus Management (`useFocusTrap.js`, `Modal.jsx`, `Drawer.jsx`, `CommandPalette.jsx`, `DashboardLayout.jsx`):**
  - Open dialogs, slide-over drawers, the mobile navigation drawer, and the `Ctrl K` Command Palette now lock body scroll cleanly, move focus inside on open, cycle `Tab` / `Shift+Tab` inside boundaries, dismiss via `Escape`, and return keyboard focus back to the exact triggering button on close.
  - Notification popover dismissal via `Escape` now restores focus directly to the notification bell button.
- **Mobile & Tablet Navigation Safety (`DashboardLayout.jsx`, `Tabs.jsx`):**
  - Mobile bottom navigation tabs enforce a `>= 44px` hit height (`min-h-[44px] min-w-[52px]`) and iOS bottom safe-area inset (`pb-[max(0.375rem,env(safe-area-inset-bottom))]`), while `<main>` reserves `pb-24 lg:pb-8` so footer actions never slip behind fixed chrome.
  - `TabsList` supports multi-row wrapping (`wrap` prop in Admin Studio) alongside automatic `scrollIntoView` on active tabs so users on `360px`/`390px`/`768px` never lose visibility of which tab is selected.
- **Global Overlay Layering (`GateNotesReader.jsx`, `Modal.jsx`):**
  - Portaled the full-screen `GateNotesReader` overlay to `document.body` (`z-[70]`) so page-level fade animations inside `<main>` no longer allow sticky top headers or sidebars to paint over fullscreen revision notes.
- **Runtime Error Recovery (`ErrorBoundary.jsx`, `main.jsx`, Catalogues):**
  - Added `<ErrorBoundary>` at both application root (`main.jsx`) and dashboard `<Outlet />` level (`DashboardLayout.jsx`) with one-click recovery.
  - Replaced silent `catch {}` blocks on primary data fetches in `CodingCataloguePage` and `GateCataloguePage` with retryable `<ErrorState onRetry={...} />`, and surfaced sidebar load failures via `showToast` in `AiAssistantPage`.

---

## 2. Forms, Clarity & Contrast Refinements

- **Auth Deduplication & Validation Announcements (`LoginPage.jsx`, `RegisterPage.jsx`, `PublicLayout.jsx`, `Input.jsx`, `Select.jsx`, `Textarea.jsx`):**
  - Replaced duplicated local `AuthInput` / `AuthSelect` controls with shared accessible primitives wiring `aria-describedby` (error + helper IDs), `aria-invalid`, `role="alert"`, visual `*` indicators on required fields, and `autoComplete` tokens (`email`, `current-password`, `new-password`, `name`, `organization`).
  - Adjusted `AuthLayout` split breakpoint from `md:` to `lg:` so `768×1024` tablets receive the spacious single-column auth card without field clipping.
- **High-Contrast Disabled Buttons (`Button.jsx`):**
  - Replaced washed-out `disabled:opacity-50` styling on `primary` actions (e.g. empty chat `Send`, interview `Reply`, community `Post Reply`, proctored consent `I Agree & Enter Test`) with high-contrast muted slate surfaces in both Light and Dark themes.
- **Clean DevTools Form Semantics:**
  - Added explicit `id`, `name`, and `aria-label` attributes to form controls across `ProfilePage`, `CardCustomizerDrawer`, `AiAssistantPage`, `InterviewSessionPage`, `ProblemSolvePage` selects/custom-stdin, `GateNotesReader` search, and per-user role selects in `AdminStudioPage`.
  - Standardized `resize-none` on constrained chat, bio, and forum composers so dragging never breaks panel geometry.

---

## 3. Module-by-Module UX Improvements

### Dashboard & Identity Presence (`/dashboard`, `/profile`, `/u/:username`)
- Preserved honorific prefixes (`Dr. Arthur`) instead of `"Welcome back, Dr."`, surfaced user name + role in the header pill, unified hero CTA hierarchy (`Solve DSA` button), removed redundant heatmap summary headers, and standardized singular/plural counts (`1 Day`, `1 Session Evaluated`, `1 mock`).
- Fixed `14-Day Activity History` Recharts BarChart margins + added `<YAxis>` numeric scale ticks so `"11-21"` never clips.
- Replaced misleading hyperlink underline on static `Personalized Recommendations` text and prefixed secondary topic pills with `"Also review:"`.
- Auto-scrolled the 52-week `Heatmap` to current activity on initial render and live viewport resizes, spread 52 columns evenly across desktop width, and added keyboard `onFocus`/`onBlur` tooltip support.
- Stopped 3D medallions in `AchievementGallery` from spinning edge-on into unreadable slivers and repaired invalid `<polyline>` SVG paths in diamond/achievement art.
- Aligned `/u/:username` public profile bar cleanly to the `max-w-md` portrait card width and added mobile footer horizontal insets.

### Coding Arena (`/coding`, `/coding/solve/:slug`)
- Added transparent cursor pagination (`res.pagination || res.meta`) in `CodingCataloguePage` so unfiltered visits surface all **26** problems (including `Hard: 2`) instead of silently stopping at page 1 (`20` rows).
- Separated keyboard focus cleanly from nested action buttons (Problem title `<Link>` + `Solve` `<Button>`), prevented metric header truncation (`Matching Problems` / `MetricItem` line wrapping), and formatted Markdown inline code (`` `nums` ``, `` `target` ``) as styled `<code>` elements on `ProblemSolvePage`.

### Academics & AI Assistant (`/academics`, `/ai-assistant`)
- Added concise branch badges (`CSE`, `IT`, `ECE`, `ME`) and wider `sm:w-80` branch selector width so `"Computer Science and Engineering"` fits cleanly; wrapped semester tabs on small mobile viewports; allowed 2-line document titles in `SubjectDetailWorkspace`.
- Constrained AI Assistant mobile/tablet height (`h-[calc(100dvh-9.5rem)]`) so the composer stays visible inside `768×1024` & `390×844` viewports above the mobile bottom bar without horizontal overflow; deduplicated citation badges and removed raw internal `t_*` topic tokens.

### GATE Prep, CBT & Mock Interviews (`/gate`, `/gate/test/:id`, `/interviews`)
- Replaced the 41-item horizontal revision tag overflow with a clean 12-tag default + toggleable `+29 More Topics` expansion.
- Fixed `\infty` (`∞` vs `∈fty`), `*italic*`, `$`, and `_{...}` math parsing in `GateNotesReader`.
- Added in-exam `ThemeToggle`, Calculator `Backspace` ARIA labeling, and symmetric `2×2` + action footer layout on mobile in `GateTestPage`.
- Clarified pending vs scored evaluation counts in `InterviewHubPage`, standardized `Behavioral` badge labels, harmonized EON dog frames across Light/Dark modes, and surfaced `Host: Standby/Speaking` in the mobile interview sub-header.

### Community & Admin Studio (`/community`, `/admin`)
- Wrapped Category filters so `"Career Advice"` never clips, stripped raw Markdown tokens in feed excerpts, added visual `*` on required description fields, and replaced raw emojis in reply reactions visually with Lucide icons (`Lightbulb`, `Rocket`, `Heart`) preserving `aria-pressed` and existing ARIA labels.
- Wrapped Admin's 5 studio tabs (`TabsList wrap`), loaded up to 100 problems/users per tab (all 26 problems visible), Title Cased difficulty badges, humanized role options (`Student`, `Senior Mentor`, `Content Admin`, `Platform Admin`), cleaned double-parenthesis alumni badges and placeholder `@user` handles, and balanced table column widths so `Users & Alumni` actions fit unclipped at `1440×900`.

