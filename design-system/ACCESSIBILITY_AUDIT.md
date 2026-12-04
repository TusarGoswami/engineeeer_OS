# EngineerOS — Accessibility & Lighthouse Audit (Phase 3)

**Audit Date:** December 4, 2026  
**Scope:** Both Light (`:root`) and Dark (`.dark`) semantic themes across public, auth, and workspace views.

---

## 1. Tooling & Measurement Methodology

| Tool / Environment | Scope Covered | Status & Limitation Notes |
|---|---|---|
| **Chrome DevTools Lighthouse `13.6.0` + `axe-core 4.14.0`** | Real browser runs on `http://localhost:4173/login`, `/register`, `/u/nonexistent` (Light & Dark themes, Desktop `1440×900` & Mobile `390×844`) | Executed cleanly via browser subagent (`4f063b4e`) **prior to** the final CTA contrast/target-size fixes below. Subagent subsequently hit model quota (`429`) before re-running post-fix Lighthouse sweeps; therefore post-fix numeric Lighthouse scores are **not fabricated**. |
| **Vitest + Testing Library JSDOM A11y & Shell Suites** | Modal/Drawer focus trapping (`useFocusTrap`), `aria-labelledby`/`aria-describedby`, `CommandPalette` keyboard combobox navigation, `ErrorBoundary` `role="alert"`, `RouteFallback` `role="status"`, and `44px+` mobile nav touch targets | Implemented & executed locally in [accessibility.test.jsx](../client/src/components/__tests__/accessibility.test.jsx) and [reliability.test.jsx](../client/src/services/__tests__/reliability.test.jsx). |
| **Browser Accessibility Tree Snapshots** | Verified `<html lang="en">`, `<main>`, `<header>` (`banner`), `<nav>`, `<aside>` (`complementary`), `<h1>`/`<h2>` heading hierarchy, form label association, and `Skip to main content` link on `/dashboard` & `/coding` | Observed verbatim in Chrome accessibility snapshots (`4f063b4e`). |

---

## 2. Pre-Fix Chrome Lighthouse Findings & Implemented Fixes

### Measured Baseline Lighthouse Results (`http://localhost:4173`, `axe-core 4.14.0`)

| Route / Mode | Theme & Viewport | Accessibility | Best Practices | SEO | Failed Checks Observed |
|---|---|---:|---:|---:|---|
| `/login` (Navigation) | Light, Desktop `1440×900` | `92` | `96` | `92` | `color-contrast` (`3.08:1`), `target-size` (`20×20` eye button), `errors-in-console` (unauthenticated `401` on `/auth/refresh`), `robots-txt` |
| `/login` (Snapshot) | Dark, Mobile `390×844` & Desktop `1440×900` | `92` | `100` | `83` | `color-contrast` (`3.08:1`), `target-size` (`20×20` eye button), `robots-txt` |
| `/u/nonexistent` (Snapshot) | Light & Dark, Desktop `1440×900` | `91` | `100` | `83` | `color-contrast` (`3.08:1`), nested `<Link><Button>` target clipping (`0.4px`), `robots-txt` |

### Fixes Implemented After Audit

1. **WCAG AA CTA Button Contrast (`>= 4.5:1` across Light & Dark Themes):**
   - Root Cause: `#FFFFFF` foreground text on `--color-brand` (`#EF6B22`, `bg-brand-500`) had a contrast ratio of **`3.08:1`**, failing `axe-core` `color-contrast`.
   - Fix: Added semantic `--color-brand-cta: #C2410C` (`brand.cta`, contrast **`5.18:1`** against `#FFFFFF`) in [index.css](../client/src/index.css) and [tailwind.config.js](../client/tailwind.config.js), and applied it to [Button.jsx](../client/src/components/Button.jsx) (`primary`, plus `emerald-700` `#047857` `5.48:1` for `success`), [IconButton.jsx](../client/src/components/IconButton.jsx), [LoginPage.jsx](../client/src/features/auth/LoginPage.jsx), [RegisterPage.jsx](../client/src/features/auth/RegisterPage.jsx), [PublicLayout.jsx](../client/src/layouts/PublicLayout.jsx), [PublicProfilePage.jsx](../client/src/features/profile/PublicProfilePage.jsx), [GateCataloguePage.jsx](../client/src/features/gate/GateCataloguePage.jsx), [AcademicsPage.jsx](../client/src/features/academics/AcademicsPage.jsx), [CodingCataloguePage.jsx](../client/src/features/coding/CodingCataloguePage.jsx), [AiAssistantPage.jsx](../client/src/features/ai-assistant/AiAssistantPage.jsx), [DashboardLayout.jsx](../client/src/layouts/DashboardLayout.jsx), and high-contrast avatar initials in [Avatar.jsx](../client/src/components/Avatar.jsx).
2. **Minimum Pointer / Touch Target Sizes (`>= 24px × 24px`):**
   - Enlarged password visibility toggles (`Show characters` / `Hide characters`) in [LoginPage.jsx](../client/src/features/auth/LoginPage.jsx) and [RegisterPage.jsx](../client/src/features/auth/RegisterPage.jsx) from `20×20 px` (`p-0.5`) to `28×28 px` (`min-w-[28px] min-h-[28px] inline-flex items-center justify-center`).
3. **Eliminated Nested Interactive Controls (`<a><button>`) on Public Profile:**
   - Replaced `<Link><Button>` wrappers in [PublicProfilePage.jsx](../client/src/features/profile/PublicProfilePage.jsx) (*Create Your Card* and *Back to EngineerOS*) with direct styled `<Link>` controls, removing invalid interactive nesting and `0.4px` inline-anchor height clipping.
4. **Crawler / SEO Metadata:**
   - Added [client/public/robots.txt](../client/public/robots.txt) (`User-agent: *\nAllow: /`) so `/robots.txt` returns plain text instead of falling back to SPA `index.html`.

---

## 3. Remaining Known Trade-Offs & Notes

- **Initial Anonymous `/auth/refresh` Console Log:** On cold unauthenticated loads (`/login`, `/register`, `/u/:username`), `AuthProvider` probes `POST /api/v1/auth/refresh` using the `httpOnly` cookie; when absent, Express legitimately responds `401 Unauthorized`, which Chrome logs to DevTools Console (`errors-in-console` in navigation Lighthouse mode). Eliminating that probe would require a public session-check endpoint returning `200 { authenticated: false }` or client hint cookie, deferred to keep the existing auth API contract untouched.
- **Lighthouse Post-Fix Re-Verification:** Re-running Lighthouse via Chrome DevTools (`mcp_chrome_devtools`) on authenticated routes (`/dashboard`, `/coding`, `/gate`, `/profile`) and re-scoring `/login` and `/u/:username` is recommended once model quota resets.

