# EngineerOS — Cinematic Landing Page Visual Design Specification (Phase 2)

**Design Status:** Phase 2 Proposal — Awaiting Approval (Zero application code modified)  
**Baseline Alignment:** [LANDING_PAGE_AUDIT.md](./LANDING_PAGE_AUDIT.md) · [MASTER.md](./engineeros/MASTER.md)  
**Creative Direction:** *Cinematic Editorial × Premium Engineering × Immersive Product Storytelling*

---

## 1. Visual Language & Core Art Direction

EngineerOS is an architectural operating system for engineering students — the public launch experience must reflect Swiss engineering precision, developer IDE clarity, and magazine-grade editorial restraint.

- **Palette Integrity:** Built exclusively on existing semantic variables from [index.css](../client/src/index.css) and [tailwind.config.js](../client/tailwind.config.js):
  - **Dark Canvas / Surfaces:** `#101820` canvas · `#141E28` chrome · `#1A2631` card · `#243440` elevated · `#30404D` hairline borders.
  - **Light Canvas / Surfaces:** `#F5F7F9` canvas · `#FFFFFF` card/chrome · `#F0F3F6` elevated · `#E1E7ED` hairline borders (structured contrast via subtle depth & ink boundaries — never flat washed white).
  - **Accents:** Brand orange `#EF6B22` (drafting accents, active borders, telemetry), WCAG AA `#C2410C` (`--color-brand-cta`, `5.18:1` contrast with `#FFFFFF` CTA text), emerald compiler `#067A59`/`#3BD5A3`, signal amber `#B46307`/`#F5A623`. Zero blue/purple AI gradients or neon blurs.
- **Anti-Patterns Explicitly Excluded:**
  - No centered boilerplate hero with 2 pill buttons above an ungrounded floating rectangle.
  - No uniform 3-column or 8-card feature grids repeated down the page.
  - No decorative floating blobs, purple/cyan glows, generic AI stock vector illustrations, fake user counters, or invented student testimonials.

---

## 2. Hero Section — Three Competing Concepts & Recommendation

Because the opening fold defines brand caliber, three full editorial compositions were evaluated against EngineerOS identity, above-the-fold product clarity, responsiveness, and Core Web Vitals (`LCP <= 1.2s`, `CLS < 0.05`).

### Concept A — *Editorial Split Telemetry Canvas* ⭐ RECOMMENDED

- **Composition (`12-Col Asymmetric Split: 5 / 7`):** Left `5` columns house crisp editorial typography and immediate actions within comfortable `52ch` reading width; right `7` columns showcase a multi-plane interactive **EngineerOS Workspace Stage** extending visually toward the viewport right margin inside `overflow-x: clip`.
- **Copy & Hierarchy:**
  - **Eyebrow (`11px`, `JetBrains Mono`, uppercase, `+0.16em` tracking):** Glowing hairline pulse dot (`#EF6B22`, disabled on reduced motion) + `~/ENGINEEROS · ONE UNIFIED WORKSPACE`
  - **Headline (`<h1>`, `Manrope` Bold `800`, `clamp(2.35rem, 4.4vw, 4.15rem)`, `-0.03em` tracking, `1.04` line-height):**  
    **"Your entire engineering journey. One workspace."** *(Emphasis on "One workspace." underlined by a 2px architectural `#EF6B22` drafting rule anchored beneath the baseline — zero tacky text gradients.)*
  - **Supporting Copy (`16px`–`18px` `Inter`, `--text-body`, `1.6` line-height):**  
    *"Coursework tracking, Monaco multi-language coding practice, proctored GATE CS simulations, AI study assistance, and voice mock interviews — engineered into a single coherent platform."*
- **Navigation (`LandingNavbar`):** Sticky full-width hairline bar (`64px` desktop, `56px` mobile; `bg-navbar/90 backdrop-blur-md`; `1px` `--border-subtle` bottom rule):
  - Left: `BrandLogo` (`/`).
  - Center (`lg+`): 3 architectural section links with `01`/`02`/`03` subtle prefix hover (`#modules` *Modules*, `#showcase` *Showcase*, `#journeys` *For Students*).
  - Right: `ThemeToggle`, `Log In` (`/login` hairline text link), primary `Get Started` (`/signup` in `bg-brand-cta` `#C2410C` white text).
- **CTA Placement:**
  - Primary CTA: **`Get Started`** → `/signup` (`bg-brand-cta hover:bg-brand-800 text-white`, `44px` height, magnetic micro-nudge arrow `translateX(3px)` on hover).
  - Secondary CTA: **`Explore Platform`** → smooth anchor `#showcase` (`bg-card border-surface-600 text-surface-100`, `44px` height).
  - Subtle factual monospace note underneath: `Academic tracking · Monaco DSA Sandbox · GATE CBT · Voice Interviews`
- **Product Preview Architecture (No Fake UI / No Unanchored Floating Shapes):**
  - **Workspace Mode Switcher Strip (Interactive right inside stage header):** `01 / Overview` · `02 / Coding Arena` · `03 / GATE CBT`. Allows instant preview switching *above the fold* with `0px` layout shift.
  - **Stage Main Plane:** Authentic browser/workspace frame showing theme-matched high-DPI WebP capture of EngineerOS Dashboard (default), Coding Arena, or GATE Test Simulator.
  - **Anchored Edge Telemetry Bracket (Desktop/Laptop bottom-left overlap within stage bounds):** Crisp bordered panel matching `Card` surface displaying real implemented module affordances (*Today's Focus progress bar + 14d Streak heatmap cell sample in `JetBrains Mono`*) physically docked to the stage perimeter.
- **Background Atmosphere:** Fine `48px` architectural drafting grid (`1px` `--border-subtle` at `28%` opacity fading radially away from center-right), paired with a subtle `4%` warm `#EF6B22` radial glow behind the right stage (Light: warm slate `#E1E7ED` grid on `#F5F7F9` canvas).
- **Animation Sequence (`0ms`–`780ms`, immediately interactive):**
  - `0ms`: Navbar & architectural hairline grid appear cleanly (no blocking preloader).
  - `60ms`: Eyebrow slides up `10px` (`opacity 0 → 1`, `320ms`).
  - `120ms`–`340ms`: `<h1>` lines reveal upward through crisp `overflow: hidden` / `clip-path: inset(0 0 100% 0)` masks (`520ms`, `cubic-bezier(0.16, 1, 0.3, 1)`).
  - `280ms`: Supporting copy + both CTAs fade-translate (`opacity 0 → 1`, `translateY(14px → 0)`), becoming clickable before the stage finishes settling.
  - `320ms`–`760ms`: Right Workspace Stage enters cleanly (`opacity 0 → 1`, `translate3d(24px, 0, 0) → 0`), followed `120ms` later by the docked telemetry bracket (`translateY(12px) → 0`).
- **Desktop (`1440`/`1366`) & Mobile (`390`/`360`) Adaptation:** On `< 1024px`, transitions cleanly to a tight single-column editorial stack (`<h1>` crisp `2.15rem`, `44px` full-width-friendly CTA pair, interactive stage bezel docked right beneath with compact horizontal padding and docked bracket collapsed below preview to avoid overlapping screenshots on small screens).

### Concept B — *Broadsheet Panoramic Aperture*

- **Headline & Hierarchy:** Asymmetric top editorial header (`8 cols` full-width `clamp(2.75rem, 5.4vw, 4.75rem)` headline on left + `4 cols` concise subhead & CTA stack on right), spanning directly into a full-bleed `16:9` bottom browser stage (`Hero` takes `94dvh`).
- **Motion:** Panorama frame begins slightly recessed (`scale(0.96)`, subtle `translateY(28px)`) and expands smoothly to edge-to-edge alignment over the first `220px` of page scroll.
- **Why Not Primary:** On `1366×768` laptops and `390×844` mobile, stacking a broadsheet copy band above a wide dashboard compresses the actual application preview partially below the fold until scroll, reducing immediate product legibility compared to Concept A.

### Concept C — *IDE Command Prompt Split*

- **Composition:** `50/50` strict developer workstation split separated by a continuous center vertical `1px` hairline divider running top-to-bottom. Left half mimics a minimalist spec manifest (`01 > coding`, `02 > gate`, `03 > interview`); right half acts as a live tabbed terminal canvas cycling syntax-highlighted module configurations.
- **Why Not Primary:** Strongly appeals to systems programmers, but feels too narrow and CLI-heavy for first-year/undergraduate students looking for academic coursework tracking alongside coding & GATE.

**Verdict:** Adopt **Concept A (*Editorial Split Telemetry Canvas*)**, incorporating the restrained `01 / 02 / 03` workspace preview tab bar from Concept C neatly atop the right stage bezel.

---

## 3. Complete Eight-Section Visual Architecture

Surface cadence alternates deliberately between **Canvas (`#F5F7F9` / `#101820`)**, **Editorial Card (`#FFFFFF` / `#1A2631`)**, and **Chrome (`#FFFFFF` / `#141E28`)** across crisp `1px` full-width structural dividers — zero blurry blobs or repetitive boxed grids.

| Sec # | Section Name & File | Surface | Layout Composition | Content & Editorial Typography | Visuals / Product Proof | Scroll / Interaction Transitions | Responsive (`1440` → `768` → `360`) |
|---|---|---|---|---|---|---|---|
| **1** | **Hero Showcase** (`HeroShowcase`) | `--bg-canvas` | 12-col asymmetric `5:7` editorial split (`max-w-[1320px]`) | `<h1>` `Manrope 800` (`4.15rem` max) + mono eyebrow + crisp `Inter` subhead + dual CTAs | 3-mode Workspace Stage (`Dashboard`, `Coding`, `GATE`) w/ docked streak/task bracket | Masked clip-path reveal on mount + bounded `yPercent` parallax on stage backdrop only | `1024+`: 2-col split; `<1024`: tight vertical fold keeping CTA + stage switcher interactive |
| **2** | **The Problem / Vision** (`FragmentationNarrative`) | `--bg-card` (`border-y`) | **Sticky Left Index (`4 cols`) + Right Convergence Ledger (`8 cols`)** (Zero 3-card grid) | Section label `01 / THE PROBLEM`; editorial statement *"Six detached tools shouldn't govern one degree."* | 4 crisp typographic rows of real pain points (*Scattered syllabus PDFs, Isolated coding tabs, Unsynced GATE mocks, Unstructured interview prep*) converging into a unified EngineerOS route timeline (`/academics` → `/coding` → `/gate` → `/interviews` → `/profile`) | Sequential row reveal (`70ms` stagger); SVG convergence hairline draws smoothly (`scaleX(0→1)`) on viewport entry | `<1024`: Left heading un-sticks smoothly above full-width stacked convergence rows |
| **3** | **One Platform. Multiple Possibilities** (`ModulesShowcase`) | `--bg-canvas` | **Editorial Asymmetric Bento** (Varied `7+5`, `4+8`, `6+6`, `5+7` spanning 4 paced rows) | Heading `02 / ECOSYSTEM` + *"Eight interconnected workspaces sharing one streak and progression engine."* Each cell includes module code badge, concise purpose, concrete student workflow, and micro-UI preview | **Distinct visual composition per cell:** *(1 Coding 7c)* live code snippet + language tags + `Accepted`; *(2 Academics 5c)* interactive syllabus toggle rows; *(3 Assessments 4c)* webcam/screen pre-flight + 3-strike shield; *(4 GATE 8c)* MCQ/MSQ/NAT chips + Calculator keypad + 8 CS note tags; *(5 AI Assistant 6c)* streaming prompt + `[Notes Citation]`; *(6 Interviews 6c)* track pills + audio waveform + rubric bars; *(7 Community 5c)* `Ask a Senior` + Verified Alumni badge; *(8 Engineer Card 7c)* miniature heatmap row + 5 theme swatches + `/u/username` QR badge | Subtle row-by-row reveal (`transform` + `opacity`); crisp `1px` border highlight (`border-brand-500/45`) & subtle top-left corner index highlight on hover | `1024+`: asymmetric bento spans; `768`: balanced `2-col`; `360–480`: clean single-column stack with horizontal pill wrapping |
| **4** | **Product Showcase** (`DeepDiveStickyStage`) | `--bg-navbar` (`border-y`) | **Scroll-Linked Sticky Cinema Split (`5 cols` chapter steps + `7 cols` Sticky Browser Frame)** | 5 selectable/scroll-triggered chapters (`01 Dashboard`, `02 Coding Arena`, `03 GATE CBT & Notes`, `04 Grounded AI Tutor`, `05 Voice Mock Interviews`) with concise `What It Does / Key Capabilities` specs | **Real high-DPI WebP screenshots** (`Dashboard`, `Coding`, `GATE`, `AI`, `Interviews`) theme-matched to active `.dark` / `:root` theme inside a sleek hardware bezel with live route path indicator (`/coding/solve/two-sum`, etc.) | Scrolling left chapter triggers active chapter state via `IntersectionObserver` (`rootMargin: '-40% 0px -45% 0px'`); right sticky screen cross-fades cleanly (`280ms`); clicking any left chapter smooth-scrolls or switches immediately | `>=1024`: genuine sticky frame (wrapper uses `overflow-x: clip`!); `<1024`: vertical chapter accordions / stacked step blocks with screenshot directly paired under each chapter |
| **5** | **Every Engineering Journey** (`AudienceJourneys`) | `--bg-card` (`border-b`) | **Interactive Editorial Index Rail + Focus Dossier (`4 cols` tabs + `8 cols` showcase panel)** | 5 authentic journeys: `01 Engineering Students` · `02 Coding Practice Focus` · `03 GATE CS/IT Aspirants` · `04 Interview Candidates` · `05 Verified Seniors & Mentors` | Role workflow pipeline strip showing exact starting route → daily loop → verification outcome (no fake stats or quotes) | Tab indicator bar glides smoothly (`transform: translateY`); panel copy cross-fades (`180ms`) cleanly | Mobile `<768`: horizontal scrollable snap tab strip (`44px+` height tabs) above clean single dossier panel |
| **6** | **Complete Experience Ledger** (`CompleteExperienceBand`) | `--bg-canvas` | **Swiss Editorial Spec Table (`5 cols` thesis + `7 cols` 6-row numbered spec ledger)** | Thesis: *"Structured like engineering software."* Paired with 6 clean rows: Multi-Workflow Context, Server-Enforced Exam Integrity, Zero-API Browser Interview Audio, Theme-Aware Dual Interface, Privacy-First Engineer Card (`/u/:username` + GDPR export), Resilient Async Grading | Clean hairline typographic matrix (`JetBrains Mono` key badges + `Inter` rationale descriptions — zero boxes) | Hairline divider reveal (`scaleX`) + subtle row hover tint (`bg-elevated/45`) | Mobile stacks thesis cleanly over border-separated typographic ledger |
| **7** | **Final CTA** (`FinalCtaSection`) | `--bg-card` (`border-t`) | **Framed Architectural Monolith (`max-w-5xl` centered inside drafted `#EF6B22` corner reticles)** | Headline (`Manrope 800`, `clamp(2rem, 3.8vw, 3.1rem)`): **"Build your engineering journey with intention."** Subtitle + Primary **`Get Started with EngineerOS`** (`/signup`) + Secondary **`Sign In`** (`/login`) | Architectural corner brackets + subtle miniature verified badge emblem row (`svg` medallions from `client/public/badges/` cleanly spaced behind faint rule) | Gentle framing expansion on scroll (`scale(0.985 → 1)`) without obscuring button hit areas | Clean vertical stack, full-width primary CTA at `360px` |
| **8** | **Footer** (`LandingFooter`) | `--bg-navbar` (`border-t`) | **Minimalist Architectural 4-Column Base (`5 / 2 / 2 / 3`)** | Left: `BrandLogo`, factual 1-line summary, MIT License label. Col 2: *Platform* (`#modules`, `#showcase`, `#journeys`). Col 3: *Access* (`Log In`, `Get Started`, `Public Card Spec`). Col 4: *Repository* (`GitHub` link — exact confirmed URL, external icon indicator) + Copyright `© 2026 EngineerOS` | Hairline footer structure | Restrained link underline reveal | Stacks cleanly into 2-col (`768`) / 1-col (`360`) with `44px` link row spacing |

---

## 4. Typography & Spacing Specifications

| Token / Usage | Desktop (`>= 1024px`) | Tablet (`768px`) | Mobile (`360px–480px`) | Font Family & Weight |
|---|---|---|---|---|
| **Hero `<h1>`** | `60px`–`66px` (`-0.03em` track, `1.04` LH) | `48px` (`-0.025em`) | `34px`–`38px` (`1.08` LH) | `Manrope` Bold (`800`) |
| **Section `<h2>`** | `36px`–`44px` (`-0.025em` track, `1.12` LH) | `32px` | `26px`–`30px` (`1.15` LH) | `Manrope` Bold (`700–800`) |
| **Chapter `<h3>`** | `20px`–`24px` (`-0.015em`) | `20px` | `18px`–`20px` | `Manrope` SemiBold (`600–700`) |
| **Editorial Lead Copy** | `17px`–`18px` (`1.6` LH) | `16px` | `15px`–`16px` (`1.55` LH) | `Inter` Regular (`400`) |
| **UI Body / Spec Text** | `14px`–`15px` (`1.6` LH) | `14px` | `14px` | `Inter` Regular/Medium (`400–500`) |
| **Monospace Eyebrow / Tag** | `11px`–`12px` (`+0.14em` uppercase) | `11px` | `11px` | `JetBrains Mono` (`600`, `tabular-nums`) |
| **Section Vertical Rhythm** | `96px`–`120px` (`py-24 lg:py-28`) | `72px` (`py-16`) | `56px` (`py-14`) | — |
| **Editorial Max Container** | `max-w-[1320px] px-8` | `px-6` | `px-4` | Safe-area aware; `overflow-x: clip` |

---

## 5. Cinematic Motion Storyboard (Zero-Dependency Native Engine)

Uses strictly **compositor-only GPU properties (`transform`, `opacity`, `clip-path`)** controlled by native `IntersectionObserver`, throttled `requestAnimationFrame` scroll-progress CSS variable (`--scroll-p`), and lightweight React state transitions — **zero added third-party animation dependencies**.

| Beat / Phase | Trigger | Timing & Easing | Transform / Property Choreography | Purpose & Usability Guardrail |
|---|---|---|---|---|
| **B1: Hero Atmospheric Entrance** | Mount (`t = 0ms`) | `320ms` (`cubic-bezier(0.22, 1, 0.36, 1)`) | Drafting grid opacity `0 → 1`; eyebrow `translateY(10px) → 0` (`t=60ms`) | Establishes spatial depth immediately without blocking input |
| **B2: Masked Headline Reveal** | Mount (`t = 120ms`) | `520ms` (`cubic-bezier(0.16, 1, 0.3, 1)`), `80ms` line stagger | Each headline line sits inside an overflow wrapper translating `translateY(105%) → 0` + `clip-path: inset(0 0 100% 0) → inset(0)` | Crisp print-editorial curtain reveal with zero character DOM splitting cost |
| **B3: Copy, CTA & Stage Entry** | Mount (`t = 260ms–740ms`) | `460ms` / `620ms` (`cubic-bezier(0.16, 1, 0.3, 1)`) | Copy & CTA pair enter by `280ms` (fully interactive immediately); Workspace Stage slides in `translate3d(24px, 0, 0) → 0`; docked telemetry bracket enters at `440ms` (`translateY(12px) → 0`) | Guarantees interactive hero controls within first `~300ms` |
| **B4: Scroll Convergence Lines** | Scroll into Section 2 (`threshold: 0.2`) | `500ms` once (`unobserve` after reveal) | Convergence rule draws `scaleX(0 → 1)` from left origin; rows stagger `60ms` (`opacity 0→1`, `translateY(14px)→0`) | Communicates tool unification visually without CPU scroll-listeners |
| **B5: Bento Asymmetric Reveal** | Scroll into Section 3 (`threshold: 0.12`) | `420ms`, max `45ms` stagger per row | Row cells enter with restrained `translateY(16px → 0)` + `opacity 0 → 1` | Prevents sudden pop-in across staggered asymmetric modules |
| **B6: Sticky Stage Chapter Sync** | Continuous scroll inside Section 4 (`lg+`) | `280ms` ease-out screen cross-fade | Left chapter headings drive sticky visual swap (`IntersectionObserver` w/ central trigger band); active chapter bar indicator slides cleanly; backdrop ambient parallax shifts `translate3d(0, calc(var(--p) * -18px), 0)` strictly inside `overflow-hidden` bezel | Real product screens stay anchored in eye-line while story advances; user can still scroll freely or click chapters directly |
| **B7: Magnetic CTA & Bezel Tilt** | Desktop hover (`pointer: fine`) | `180ms` cubic-bezier | Primary button directional arrow `translateX(0 → 4px)`; bento frame border crisp highlight `--border-default` → `rgba(239,107,34,0.45)` | Restrained hardware tactile response; zero continuous idle loops |
| **B8: Mobile & Reduced-Motion Fallbacks** | `< 768px` or `prefers-reduced-motion: reduce` | Immediate / `<= 220ms` (`0.01ms` under reduced motion) | Under `prefers-reduced-motion: reduce`: bypass `IntersectionObserver` initial hiding (`data-reduced="true"`), disable parallax `--p`, render all sections immediately visible at full opacity. On `< 768px`: halve stagger delays & remove lateral horizontal offsets (`translateX`). | Zero motion sickness, zero CLS, instant accessibility clarity |

---

## 6. Real Product Visuals & Screenshot Pipeline Specification

Rather than fabricating UI or placing generic vectors inside hero frames, we will supply **real theme-matched application screenshots** backed by focused interactive component previews where appropriate:

### Required Authentic Captures (Both Light & Dark Themes = 10 Optimized `.webp` Assets)

| Capture Slot | Exact Route & Seeded State to Capture | Target Source Viewport | Crop / Output Framing | WebP Compression Budget |
|---|---|---|---|---|
| **01. Dashboard Command Center** | `/dashboard` (seeded student w/ Hero Card, Today's Focus, active Heatmap) | `1440 × 900` (`1x` or `1.5x` crisp DPR) | Top workspace crop showing Hero Profile Card + Today's Focus + Heatmap (`1280 × 800`, 16:10) | WebP `q=82`, target `< 95 kB` per file |
| **02. Coding Arena (Monaco)** | `/coding/solve/two-sum` (Python/C++ solution + green `Accepted` sample run console) | `1440 × 900` | Dual-pane editor + sample test case console (`1280 × 800`, 16:10) | WebP `q=82`, target `< 90 kB` per file |
| **03. GATE CBT Simulator** | `/gate/test/:id` (active MCQ/NAT + open Virtual Scientific Calculator + Question Matrix) | `1440 × 900` | Exam runner workspace crop (`1280 × 800`, 16:10) | WebP `q=82`, target `< 85 kB` per file |
| **04. Grounded AI Assistant** | `/ai-assistant` (syntax-highlighted Markdown code response + `[Syllabus Citation]` chips + threads) | `1440 × 900` | Assistant workspace + citations + Lottie header mascot (`1280 × 800`, 16:10) | WebP `q=82`, target `< 85 kB` per file |
| **05. Voice Mock Interviews** | `/interviews/:id` (conversation transcript + interviewer audio playback controls + dog visual / scorecard) | `1440 × 900` | Active interview room (`1280 × 800`, 16:10) | WebP `q=82`, target `< 95 kB` per file |

- **Total Asset Loading Strategy:**
  - Hero loads **1 eager picture** matching current theme (Dashboard capture `width="1280" height="800" fetchpriority="high"`), keeping Hero LCP crisp without preloading both themes simultaneously! Switching `ThemeToggle` swaps `src` to the paired Light/Dark `.webp` cleanly.
  - Below-the-fold Showcase (Section 4) renders visible active chapter screenshot normally and loads adjacent chapter captures with `loading="lazy" decoding="async"` and fixed `aspect-[16/10]` containers (`CLS = 0`).
  - Zero runtime dependency added: conversions/resizing during Phase 4 can run using existing workspace `sharp` (already installed in root/server deps) into `client/src/assets/landing/*.webp`.

---

## 7. Dark & Light Theme Coherence Specification

| Element | Dark Theme (`.dark` — `#101820` Canvas) | Light Theme (`:root` — `#F5F7F9` Canvas) | Contrast Guarantee |
|---|---|---|---|
| **Drafting Background Grid** | `rgba(48, 64, 77, 0.28)` hairline `48px` grid + `rgba(239, 107, 34, 0.06)` ambient warm focus | `rgba(203, 213, 224, 0.48)` crisp blueprint grid on `#F5F7F9` + subtle paper elevation | Preserves architectural depth without glaring bright emptiness |
| **Stage / Browser Frames** | `#1A2631` card bezel + `#30404D` outer ring + `--shadow-elevated` (`0 16px 36px rgba(0,0,0,0.48)`) + Dark UI screenshots | `#FFFFFF` card bezel + `#CBD5E0` crisp `1px` outer border + warm studio shadow (`rgba(23,33,43,0.10)`) + Light UI screenshots | Matched frame-to-screenshot polarity in both modes! |
| **Primary CTA (`Get Started`)** | `#C2410C` (`bg-brand-cta`) w/ `#FFFFFF` text | `#C2410C` (`bg-brand-cta`) w/ `#FFFFFF` text | **`5.18:1`** (WCAG AA compliant) |
| **Brand Eyebrows & Highlights** | `#F58342` (`text-brand-700` dark token) on `#101820`/`#1A2631` | `#B5430A` (`text-brand-700` light token) on `#F5F7F9`/`#FFFFFF` | `>= 5.0:1` in both themes |
| **Section Separators** | `1px solid #30404D` (`border-surface-700`) | `1px solid #E1E7ED` (`border-surface-700`) | Distinct section pacing without color stripes |

---

## 8. Accessibility, Performance & Component Architecture Summary

### Modular Landing Directory (Isolated from Workspace Chrome)
```text
client/src/
├── features/landing/
│   ├── LandingPage.jsx                 # Page orchestrator + document title/meta + lazy section flow
│   ├── landing.css                     # Scoped architectural grid, clip-path reveals, grain & sticky helpers
│   ├── hooks/
│   │   ├── useRevealOnScroll.js        # Safe IntersectionObserver + reduced-motion bypass (JSDOM safe)
│   │   └── useScrollParallax.js        # Throttled passive rAF CSS --p updater (`>=768px` & motion OK only)
│   ├── data/
│   │   └── landingContent.js           # Grounded 8-section editorial copy, 8 module specs, 5 journeys, footer links
│   └── components/
│       ├── LandingNavbar.jsx
│       ├── HeroShowcase.jsx
│       ├── FragmentationNarrative.jsx
│       ├── ModulesShowcase.jsx
│       ├── DeepDiveStickyStage.jsx
│       ├── AudienceJourneys.jsx
│       ├── CompleteExperienceBand.jsx
│       ├── FinalCtaSection.jsx
│       └── LandingFooter.jsx
└── components/
    └── PublicOnlyRoute.jsx             # Phase 3 auth guard for `/`, `/login`, `/signup`, `/register`
```

### Performance & Accessibility Hard Constraints
- **Bundle Budget:** `LandingPage` stays behind `React.lazy` in [router.jsx](../client/src/app/router.jsx); main entry bundle stays `~86 kB` (`+ <1 kB` for tiny `PublicOnlyRoute`). Landing code imports **zero** `recharts`, **zero** `@monaco-editor/react`, and **zero** `lottie-web`.
- **Accessibility:**
  - Single `<h1>` in Hero (`<header>`, `<nav>`, `<main>`, `<footer>`, `Skip to main content` link matching [DashboardLayout.jsx](../client/src/layouts/DashboardLayout.jsx)).
  - Every interactive mode tab (`HeroShowcase`, `DeepDiveStickyStage`, `AudienceJourneys`) uses proper `role="tablist"` / `role="tab"` / `aria-selected` or `<button aria-pressed>` + Arrow/Enter keyboard support.
  - All mobile drawer & navbar controls meet `>= 44×44px` hit target size and `:focus-visible` `2px` `#EF6B22` outlines.
  - Under `@media (prefers-reduced-motion: reduce)`, CSS & hooks force all reveal masks/elements directly to final `opacity: 1; transform: none; clip-path: none`.

---

## 9. Confirmation Needed Before Phase 3/4 Implementation

1. **Approval of Visual Design:** Confirm you approve Concept A (*Editorial Split Telemetry Canvas*), the 8-section visual rhythm, and paired Light/Dark real screenshot captures.
2. **GitHub Footer URL:** Confirm whether the footer repository link should point to `https://github.com/TusarGoswami/engineeeer_OS` (actual repository casing in [README.md](../README.md)) or `https://github.com/tusarGoswami/engineeeer_OS` (prompt spelling). (Note: GitHub redirects case-insensitively, so either resolves cleanly — defaulting to `https://github.com/TusarGoswami/engineeeer_OS` matches CI badges.)

