# EngineerOS — Cinematic Landing Page Reconnaissance & Architecture Audit (Phase 1)

**Audit Date:** December 5, 2026  
**Scope:** Strictly read-only architectural, design-system, module, and asset reconnaissance prior to Phase 2 landing page design. **No application code was modified in this phase.**

---

## 1. Existing Architecture Summary

| Layer | Technology & Version | Verified Implementation Notes |
|---|---|---|
| **Frontend Runtime** | React `18.3.1`, React DOM `18.3.1`, Vite `6.2.0` | Code-split SPA built from [client/src/main.jsx](../client/src/main.jsx); production entry chunk (`index-*.js`) is `86.18 kB` (`22.79 kB` gz). |
| **Routing** | `react-router-dom` `^6.29.0` | Route configuration in [router.jsx](../client/src/app/router.jsx) using `createBrowserRouter` + lazy route wrappers + `<Suspense>` + `<RouteFallback />`. |
| **Styling & UI** | Tailwind CSS `^3.4.17`, `lucide-react` `^0.475.0`, `clsx`, `tailwind-merge` | Dual-theme semantic CSS variables in [index.css](../client/src/index.css) + Tailwind mappings in [tailwind.config.js](../client/tailwind.config.js). |
| **State & Data** | `@tanstack/react-query` `^5.66.9`, `axios` `^1.8.1`, `react-hook-form`, `zod` | Query client + global Axios interceptor with single-flight refresh mutex (`api.js`). |
| **Feature Libraries** | `@monaco-editor/react` `^4.7.0`, `recharts` `^2.15.1`, `lottie-web` `^5.13.0`, `qrcode.react` `^4.2.0`, `html-to-image` `^1.11.13`, `react-easy-crop` `^6.2.4` | All heavy feature deps are currently isolated into route or action chunks. **Note:** Neither `gsap` nor `framer-motion` is installed. |
| **Backend API & Infra** | Node.js 20+ ESM, Express, MongoDB 7.0, Redis 7, BullMQ, Sharp, Pino | Versioned `/api/v1/*` routes in [server/src/app.js](../server/src/app.js); served behind Nginx ([nginx.conf](../nginx/nginx.conf)) or Vite dev/preview proxy (`/api` → `http://127.0.0.1:5000`). |

---

## 2. Current Routing, Layouts & Authentication Flow

### Current Route Map ([router.jsx](../client/src/app/router.jsx))
- **Public / Auth Shell (`<PublicLayout />`):**
  - `/` → Currently `<Navigate to="/dashboard" replace />` (forces unauthenticated visitors through `/dashboard` → `/login`).
  - `/login` → `LoginPage` (`AuthLayout` 2-column split with `BongoCatCoder`).
  - `/register` → `RegisterPage` (**Note:** `/signup` does **not** currently exist).
  - `/auth/callback` → `OAuthCallbackPage`.
- **Standalone Public Profile:** `/u/:username` → `PublicProfilePage` (supports optional `?token=` for unlisted profiles).
- **Isolated Exam Routes (`<ProtectedRoute>` without sidebar chrome):** `/gate/test/:id`, `/assessments/take/:id`.
- **Workspace Shell (`<ProtectedRoute><DashboardLayout /></ProtectedRoute>`):**
  `/dashboard`, `/profile`, `/academics`, `/coding`, `/coding/solve/:slug`, `/gate`, `/gate/results/:id`, `/ai-assistant`, `/interviews`, `/interviews/:id`, `/assessments`, `/assessments/review/:id` (`contentAdmin`/`platformAdmin`), `/community`, `/community/:id`, `/admin` (`contentAdmin`/`platformAdmin`).

### Authentication & Theme Mechanics
- **Session Boot ([AuthContext.jsx](../client/src/features/auth/AuthContext.jsx)):** On mount, `AuthProvider` attempts silent cookie restore via `authService.refresh()` (`POST /api/v1/auth/refresh`, 7-day `httpOnly` + `sameSite: 'strict'` cookie) while `isLoading` is `true`, keeping `accessToken` strictly in JS module memory ([api.js](../client/src/services/api.js)).
- **Current Gaps vs. Phase 3 Requirements:**
  1. `/` currently hard-redirects to `/dashboard`; `LoginPage` and `RegisterPage` also have **no guard redirecting already-authenticated users to `/dashboard`**.
  2. Prompt specifies `/signup`; existing codebase links and tests use `/register`.
  3. `<ProtectedRoute />` displays a loading skeleton while `isLoading === true` before evaluating `isAuthenticated` — any new `PublicOnlyRoute` for `/`, `/login`, `/signup`, `/register` must similarly wait for `isLoading === false` to prevent flash/redirect loops on browser refresh.
- **Role-Based Access Control:** Roles `student`, `senior`, `contentAdmin`, `platformAdmin` enforced in [ProtectedRoute.jsx](../client/src/components/ProtectedRoute.jsx) and server middleware ([rbac.js](../server/src/middleware/rbac.js)).
- **Theme Behavior ([ThemeContext.jsx](../client/src/context/ThemeContext.jsx) & [client/index.html](../client/index.html)):** Defaults to `'light'`, respects `?theme=dark` / `?theme=light` query overrides or `localStorage('engineeros_theme')`, and toggles `.dark` class + `data-theme` attribute before first React paint to avoid theme flicker.

---

## 3. Existing Color Palette, Tokens & Typography

All tokens live in [client/src/index.css](../client/src/index.css) and [client/tailwind.config.js](../client/tailwind.config.js). The landing page will consume **these exact CSS variables** in both Light and Dark themes:

| Role | Light Mode (`:root`) | Dark Mode (`.dark`) | CSS Variable / Tailwind Utility |
|---|---|---|---|
| **Primary Canvas** | `#F5F7F9` | `#101820` | `--bg-canvas` / `bg-canvas` |
| **Card / Section Surface** | `#FFFFFF` | `#1A2631` | `--bg-card` / `bg-card` |
| **Navbar / Sidebar Chrome** | `#FFFFFF` | `#141E28` | `--bg-navbar` / `bg-navbar` |
| **Elevated / Code Surface** | `#F0F3F6` | `#243440` | `--bg-elevated` / `bg-elevated` |
| **Subtle Border** | `#E1E7ED` | `#30404D` | `--border-subtle` / `border-surface-700` |
| **Strong Border** | `#CBD5E0` | `#3F5263` | `--border-default` / `border-surface-600` |
| **Primary Text** | `#17212B` | `#F3F6F9` | `--text-primary` / `text-surface-100` |
| **Body Text** | `#334150` | `#D2DCE6` | `--text-body` / `text-surface-200` |
| **Secondary / Metadata Ink** | `#526070` | `#A1AFBD` | `--text-secondary` / `text-surface-400` |
| **Brand Orange (Accent/Ring)** | `#EF6B22` | `#EF6B22` | `--color-brand` / `brand-500` |
| **Accessible CTA Fill (`>= 4.5:1`)** | `#C2410C` | `#C2410C` | `--color-brand-cta` / `bg-brand-cta` (`5.18:1` w/ `#FFF`) |
| **Brand Text Ink** | `#B5430A` | `#F58342` | `--color-brand-text` / `text-brand-700` |
| **Compiler Emerald** | `#067A59` (ink) / `#0B9C72` | `#3BD5A3` | `--color-compiler-text`, `--color-compiler` |
| **Signal Amber / Fault Rose / Logic Cyan** | `#B46307` / `#D13434` / `#2563A6` | `#F5A623` / `#F26363` / `#54BDF8` | Semantic telemetry & difficulty status |

- **Typography (`tailwind.config.js` & `client/index.html` Google Fonts):**
  - Display Headings: `'Manrope', 'Inter', sans-serif` (weights `500–800`, tight display tracking `-0.025em`).
  - Editorial & UI Copy: `'Inter', sans-serif` (weights `400–700`).
  - Technical Labels, Metrics & Code: `'JetBrains Mono', monospace` with `tabular-nums`.

---

## 4. UI/UX Pro Max Design Guidance Applied

Queries executed against `.agents/skills/ui-ux-pro-max/scripts/search.py` (`landing`, `gsap`, `ux`, `--design-system`):
- **Narrative Pattern (`scroll-triggered-storytelling`):** Intro Hook (Hero) → Chapter 1 (Problem/Fragmentation) → Chapter 2 (Core Capabilities) → Chapter 3 (Deep Module Showcases) → Audience Journeys & Complete Picture → Climax CTA.
- **Visual Restraint ([MASTER.md](./engineeros/MASTER.md)):** Structural `1px` borders, editorial contrast, monospace technical eyebrows, crisp Lucide SVG icons, zero blue/purple AI gradients, zero repetitive cookie-cutter 3-column icon cards.
- **Motion Discipline:** Use `clip-path` masked headlines, subtle layered parallax strictly on background/preview chrome (`5–15%` delta inside `overflow-hidden` wrappers), `transform`/`opacity` stagger reveals, hover depth on interactive frames, no scroll-hijacking, instant usability on hero load, and mandatory `@media (prefers-reduced-motion: reduce)` fallback rendering final readable states immediately.
- **Accessibility & Contrast Baseline:** Enforce `bg-brand-cta` (`#C2410C` = `5.18:1` w/ white) on primary CTA buttons, single `<h1>` headline progression, visible `:focus-visible` outlines, keyboard navigation, and `>= 44px` mobile touch targets.

---

## 5. Verified EngineerOS Capabilities (Truth Inventory)

No unimplemented or planned features will be advertised on the landing page. Status across all 10 platform modules:

| # | Module | Status | Verified Implemented Capabilities | Honest Configuration / Runtime Notes |
|---|---|---|---|---|
| 1 | **Dashboard** | Implemented | Hero Engineer Card summary, Daily Action Tasks (*What Should I Do Today?* with `PATCH` completion), 12-month Activity Heatmap & streaks, Recharts weekly breakdown, 6 module launchers, study recommendations, Lottie welcome mascot. | Reads seeded or user-generated progress aggregations. |
| 2 | **Coding Arena** | Implemented (exec configurable) | Problem directory (`difficulty`, `#tag`, search, cursor pagination), Monaco code editor (`Python 3`, `C++`, `Java`, `Node.js`), `Ctrl+Enter` sample run, `Ctrl+Shift+Enter` BullMQ queued submission, custom stdin, segregated hidden test cases. | Uses `Judge0Client` when `CODE_EXEC_PROVIDER=judge0` or local `MockJudge0Adapter` in offline/mock dev mode. |
| 3 | **Academics** | Implemented (storage configurable) | University/branch/semester subject discovery, topic completion tracker updating progress percentage, PYQs/syllabus/notes viewer (`ResourcePreviewModal`), contributor file uploads. | Uses local filesystem storage by default or Cloudinary when configured. |
| 4 | **GATE Hub** | Implemented | Timed CBT exam simulator (`MCQ` / `MSQ` / `NAT`), deterministic recursive-descent Virtual Scientific Calculator, question palette, mark-for-review, **3-strike fullscreen/focus auto-submit**, diagnostic weak-topic breakdown, **8 curated CS/IT cheatsheets** (`GateNotesReader`). | Strictly CS & IT domain mocks/notes currently seeded. |
| 5 | **AI Assistant** | Implemented (LLM configurable) | Fetch SSE streaming chat, course/subject-grounded context citations (`AcademicResource` keyword RAG), syntax-highlighted XSS-safe Markdown renderer, persistent conversation threads, Web Speech API dictation. | Uses `Anthropic` or `OpenAI-Compatible` (`Groq`) when configured, or `MockLLMAdapter` offline fallback. |
| 6 | **Mock Interviews** | Implemented (LLM + Browser TTS) | 4 tracks (`Technical`, `DSA`, `HR Behavioral`, `Project Deep Dive`), conversational Q&A turns, BullMQ rubric evaluation scorecard, Recharts score history, **free browser Web Speech API voice playback + sentence highlighting + dog speaking/idle visual**, mic dictation. | Voice playback/recognition quality depends on user browser OS voices. |
| 7 | **Assessments** | Implemented | Scheduled assessment window status (`Upcoming`/`Available`/`Closed`), **webcam & screen-share media pre-flight**, locked full-viewport runner, `30s` autosave, **3-strike integrity auto-submit**, faculty signal review (`/assessments/review/:id`). | Client-side integrity telemetry logged to backend moderation queue. |
| 8 | **Community** | Implemented | Forum feed (`Ask a Senior`, `Verified Alumni`, topic categories, search, sorting), Markdown posts, segregated replies, atomic post/reply upvotes, **author Accepted Solution** marking. | Real-time websockets are not used; updates occur via queries/mutations. |
| 9 | **Engineer Card & Profile** | Implemented | **5 visual themes** (`terminal`, `minimalist`, `varsity`, `monolith`, `blueprint`), **7 section visibility toggles**, portrait & landscape card faces, QR code, `html-to-image` 2× PNG export, avatar cropper (`sharp` EXIF-stripped WebP), **13 deterministic platform badges**, 52-week heatmap, `/u/:username` public & unlisted `?token=` sharing, GDPR JSON export & account deletion. | — |
| 10 | **Admin Studio** | Implemented | Role-gated Governance Console (`contentAdmin` / `platformAdmin`) for coding problem/test-case CRUD, assessment scheduling, integrity signal verdicts (`penalize` / `dismiss`), and `platformAdmin`-only role & Verified Alumni promotion. | Admin routes excluded from public landing showcase (governance/internal tool). |

- **Strictly Excluded (Do Not Advertise):** Fake user counts, fake student testimonials, mobile native apps, live video calling with seniors, or unconfigured multi-branch GATE streams beyond verified functionality.

---

## 6. Available Visual Assets & Product Preview Strategy

### Existing Tracked Visual Assets
- **Brand Identity:** `client/public/favicon.png`, [BrandLogo.jsx](../client/src/components/BrandLogo.jsx), `client/public/mascot.svg`.
- **Interactive Coded Mascot:** [BongoCatCoder.jsx](../client/src/components/BongoCatCoder.jsx) (animated SVG developer cat — best kept for auth or optional small accent, not a generic SaaS hero crutch).
- **Lottie Animations:** `client/src/assets/dashboard-welcome-mascot.json` (`51 kB`), `client/src/assets/ai-robot-mascot.json` (`14 kB`).
- **Real Media & Badges:** `13` custom SVG medallions in `client/public/badges/*.svg`; `interview-dog-idle.webp` (`~30 kB`) & `interview-dog-speaking.webp` (`~794 kB`).
- **Pre-Captured Application Screenshots:** **None exist in source control yet.**

### Recommended Visual Showcase Strategy
Combine two authentic, lightweight techniques with zero fake capabilities:
1. **Captured Production WebP Screenshots (Optimized `< 120 kB` each, stored in `client/src/assets/landing/`):** During Phase 4, capture real EngineerOS dark & light UI screenshots of **Dashboard**, **Coding Arena (Monaco)**, **GATE CBT + Calculator**, and **AI Assistant** from the live running app, converted to crisp compressed `.webp` with explicit `width`/`height` + `loading="lazy"` below the fold. *(Fallback if live capture hits auth/data setup limits: deterministic faithful JSX mini-stage recreations strictly mirroring actual EngineerOS UI controls, tokens, and telemetry schemas.)*
2. **Live Interactive Editorial Compositions (Built from Real Design Tokens & Primitives):** Interactive tabbed/sticky **Product Experience Showcase** pairing authentic EngineerOS card components (`ProfileCard` preview mockup using real `Heatmap` cells, badge medallions from `public/badges/*.svg`, Monaco code snippet + test-pass status pill, GATE MCQ/MSQ/NAT interactive sample question or score breakdown UI) that respond cleanly to both **Dark and Light themes** in real time!

---

## 7. Recommended Landing Page & Routing Architecture

```text
client/src/
├── features/landing/
│   ├── LandingPage.jsx                 # Lazy route entry at `/`
│   ├── landing.css                     # Isolated editorial grain, clip-path reveal & parallax CSS vars
│   ├── data/
│   │   └── landingContent.js           # Grounded 8-section copy, module specs, audience journeys
│   └── components/
│       ├── LandingNavbar.jsx           # Sticky editorial header (BrandLogo, section anchors, ThemeToggle, Log In, Get Started)
│       ├── HeroShowcase.jsx            # Above-the-fold editorial headline reveal + live Workspace Stage preview
│       ├── FragmentationNarrative.jsx  # Section 2: Asymmetric fragmented-tools vs unified OS editorial spread
│       ├── ModulesShowcase.jsx         # Section 3: Non-uniform asymmetric showcase across 8 core modules
│       ├── DeepDiveStickyStage.jsx     # Section 4: Sticky split showcase (Dashboard, Coding, GATE CBT, AI, Interviews)
│       ├── AudienceJourneys.jsx        # Section 5: 5 engineering student personas with clear value mapping
│       ├── CompleteExperienceBand.jsx  # Section 6: Typographic/index ledger summarizing unified workflows
│       ├── FinalCtaSection.jsx         # Section 7: Editorial closing CTA band
│       └── LandingFooter.jsx           # Section 8: BrandLogo, links, Log In / Get Started, GitHub repo link
├── components/
│   └── PublicOnlyRoute.jsx             # Waits for isLoading, redirects authenticated users to /dashboard
└── app/router.jsx                      # `/` -> LandingPage (via PublicOnlyRoute), `/signup` & `/register` -> RegisterPage
```

- **Auth & URL Harmonization:**
  - `/` renders `LandingPage` for unauthenticated visitors and cleanly `<Navigate to="/dashboard" replace />` when `isAuthenticated === true` (after `AuthContext` finishes initial refresh check).
  - `/login` and `/signup` + `/register` render inside `PublicLayout` wrapped by `PublicOnlyRoute` so already-authenticated users hitting `/login`, `/signup`, or `/register` also redirect cleanly to `/dashboard`.
  - Keep both `/signup` (landing CTAs) and `/register` (preserving existing internal links/tests) active without breaking any route.
  - **Question to confirm before Phase 2:** The prompt mentions `https://github.com/tusarGoswami/engineeeer_OS` (triple `e`), while [README.md](../README.md) links `https://github.com/TusarGoswami/engineeeer_OS` (actual GitHub repo slug in CI/clone badges). Confirm which exact repository URL should appear in the landing footer (we recommend `https://github.com/TusarGoswami/engineeeer_OS`).

---

## 8. Recommended Animation Strategy

- **Existing Inventory:** Zero dedicated motion library installed (`lottie-web` is loaded lazily on `/dashboard` & `/ai-assistant`; Tailwind keyframe helpers exist in `index.css`).
- **Strategy Comparison:**
  - **Recommended — Option A (Zero-Dependency Native Compositor Engine):**
    - Uses `IntersectionObserver` scroll reveals (`useRevealOnScroll` hook), subtle throttled `requestAnimationFrame` scroll-progress CSS custom properties (`--p`) for sticky progress indicators and bounded vertical backdrop parallax (`transform: translate3d`), masked CSS `clip-path` + `translateY` stagger sequences in hero, and pointer-tracked button highlight hover.
    - **Why:** Adds `0 kB` of third-party vendor JS (keeps Phase 3 `86.18 kB` entry chunk intact), zero React StrictMode/SSR lifecycle friction, trivial `matchMedia('(prefers-reduced-motion: reduce)')` support, and passes JSDOM tests cleanly with tiny defensive guards.
  - **Alternative — Option B (`gsap` + `ScrollTrigger` lazy-loaded strictly inside `LandingPage`):**
    - Adds `~28–35 kB` gzip inside the `/` chunk (no impact on `/dashboard` or `/coding`), useful if you specifically want GSAP SplitText/ScrollTrigger scrubbed timelines.
- **Safety Guarantees:** Immediate hero interactivity (`<= 350 ms` headline + CTA availability), zero scroll-hijacking, GPU-only `transform` + `opacity` + `clip-path`, pause/unobserve off-screen observers, and simplified static transitions on mobile & `prefers-reduced-motion: reduce`.

---

## 9. Risks, Mobile & Performance Considerations

1. **Auth Refresh Flash / Redirect Loop on `/`:**
   - *Risk:* If `/` immediately renders landing DOM while `AuthProvider` is still awaiting `/api/v1/auth/refresh`, an authenticated user opening `/` sees a brief landing flash before `/dashboard`, or premature redirect breaks `/auth/callback`.
   - *Mitigation:* `PublicOnlyRoute` renders `RouteFallback fullScreen` while `isLoading === true` (matching `ProtectedRoute`) or lets `/` render cleanly once session restore resolves (and remember existing tests test `<LoginPage>` directly without `PublicOnlyRoute`).
2. **Entry Bundle Bloat:**
   - *Risk:* Importing heavy charting (`recharts`), Monaco (`@monaco-editor/react`), or Lottie JSON (`51 kB`) into the Landing Page would recreate the initial bundle bloat solved in Phase 3.
   - *Mitigation:* `LandingPage` is `React.lazy`-loaded in `router.jsx` and must **never** import `recharts`, `@monaco-editor/react`, or `html-to-image`; use crisp bespoke preview components + optimized `.webp` captures instead.
3. **Lighthouse CLS, Contrast & Touch Targets (`360px`–`1440px`):**
   - Sticky split showcases flatten cleanly to single-column stacked chapters below `1024px`.
   - Use `min-h-dvh`, `overflow-x: clip` (note: use `clip` instead of `hidden` on section wrappers so `position: sticky` inside Section 4 works reliably!), explicit aspect ratios on visual frames (`CLS < 0.05`), `bg-brand-cta` white-text contrast (`>= 4.5:1`), and `>= 44px` mobile navigation targets.

