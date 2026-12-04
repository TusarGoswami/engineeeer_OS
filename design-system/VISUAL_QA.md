# EngineerOS — Phase 2 Live Browser Visual QA Report

> Visual inspection conducted in Google Chrome via Antigravity DevTools against the live EngineerOS application (`http://localhost:3001`, proxying `/api` to backend port `5000`) across five viewport sizes and both Light and Dark themes.
>
> *Inspection coverage methodology:* Because `evaluate_script` was restricted by user permission rules in Chrome DevTools, overflow and clipping checks combined full-page/scrolled viewport screenshots, accessibility tree snapshots, horizontal-scroll navigation checks, and console/network/DevTools issue inspection.

---

## 1. Viewports & Themes Matrix Tested

| Viewport Class | Dimensions | Themes Inspected | Focus Areas |
|---|---|---|---|
| **Desktop** | `1440 × 900` | Light & Dark | Full shell, Bento Hero, charts, tables, dual-column split editors & modals |
| **Laptop** | `1366 × 768` | Light & Dark | Auth split layout, Dashboard fold/chart edges, Coding IDE, AI Assistant |
| **Tablet** | `768 × 1024` | Light & Dark | Hamburger drawer, auth tablet breakpoint, grid wrapping, AI Assistant bottom clearance, Admin tables |
| **Mobile** | `390 × 844` | Light & Dark | Bottom navigation spacing, semester chips, heatmap scroll, CBT button grids |
| **Small Mobile** | `360 × 800` | Light & Dark | Narrow edge margins, footer wrap, mobile drawer overlay, table overflow wrappers |

---

## 2. Screens & Routes Inspected

1. **Public & Authentication:** `/login`, `/register`, `/u/alexjohnson` (Public Profile Card)
2. **Application Shell (`DashboardLayout`):** Fixed desktop sidebar, sticky top header (`Quick jump & search…`, `Ctrl K` Command Palette, `ThemeToggle`, Notifications popover, identity pill), mobile drawer overlay, mobile bottom quick nav (`Dashboard`, `Coding`, `GATE`, `Academics`, `Profile`)
3. **Command Center:** `/dashboard` (Hero Welcome + Identity Card showcase, `Today's Focus` completion/snooze, `Annual Consistency Stream` Heatmap, `14-Day Activity History` BarChart, `Personalized Recommendations`, 6 Workspace navigation tiles, `Share Card` export modal)
4. **Profile & Achievement Vault:** `/profile` (`Academic & Info`, `Badges`, `Activity Stream` tabs; `Customize Profile Card` drawer across live themes; `Share & Export` modal)
5. **Coding Arena:** `/coding` (search, difficulty/tag pills, sort dropdown, difficulty strip), `/coding/solve/two-sum` (split layout, Markdown statement, Monaco editor, testcases/custom stdin console, `Run`, `Reset Starter`, Submissions)
6. **Academic Hub:** `/academics` (semester switcher, branch switcher, overview strip, search) + `CS203` `SubjectDetailWorkspace` (syllabus units, topic inspector, document preview modal, resources tab)
7. **AI Academic Assistant:** `/ai-assistant` (thread sidebar, mobile drawer, subject selector, prompt suggestions, Markdown + citation chips, voice/text composer)
8. **GATE Prep & CBT Simulator:** `/gate` (`Mock Tests` & `Revision Notes & Formulas`, topic filters), `Operating Systems` Revision Notes overlay reader (`GateNotesReader`), `/gate/results/6b12824bae0aa092092e0a60`, `/gate/test/6b007d92c00834ba1688cea0` (fullscreen prompt modal, Scientific Calculator modal, MCQ/MSQ/NAT navigation, mobile Question Palette drawer)
9. **Mock Interviews:** `/interviews` (analytics strip, 4 track cards, session history & track filters), `/interviews/6b0e7aac47db5b45effafb79` (live transcript stream, EON `InterviewDogPlayer` Standby/Speaking frame, rubric cues, composer)
10. **Assessments:** `/assessments` (proctoring policy notice, schedule filters, instructions consent modal)
11. **Community:** `/community` (category/tag filters, upvote/bookmark/share, `New Discussion` modal with Write/Preview toggle), `/community/6b007d92c00834ba1688ce92` (`Lightbulb`, `Rocket`, `Heart` Lucide reaction pills, Markdown reply composer)
12. **Admin & Faculty Studio:** `/admin` (`Overview`, `Problems`, `Exams & Assessments`, `Integrity Queue`, `Users & Alumni` tabs + all 4 modals: Author Problem, Schedule Exam, Integrity Review Verdict, Verify Alumni)

---

## 3. Visual & UI Defects Identified (Passes 1–2) & Resolutions Verified (Passes 3–5)

| Screen / Component | Visual / Functional Problem Found | Resolution Implemented | Live Verification Status |
|---|---|---|---|
| **Badge Art (`BadgeMedallionArt.jsx`, `AchievementBadge.css`)** | `<polyline points="26,44 74,44 M36,30 ...">` triggered an SVG parse console error and broke diamond facets; 360° Y-axis rotation left medallions edge-on (~10px vertical slivers). | Converted to valid `<path d="..." />`; replaced full 360° edge-on spin with sculptural front-facing `±14deg` hover/idle rocker (`respects prefers-reduced-motion`). | **Fixed & Verified** (Pass 3: 0 SVG console errors, all 13 medallions legible) |
| **Heatmap (`Heatmap.jsx`, `DashboardPage.jsx`, `ProfilePage.jsx`)** | Mobile/tablet defaulted to oldest Dec 2025 squares (`scrollLeft = 0`), hiding current streak off-screen; desktop left ~20% trailing card gap; duplicate streak bars above heatmap; `"1 Days"` plural error. | Auto-scrolls to latest weeks on mount & window resize (`syncToLatest`); distributes 52-week columns cleanly across desktop width (`md:flex md:w-full md:justify-between`); removed redundant streak summary; pluralized `1 Day` vs `Days`. | **Fixed & Verified** (Pass 3 & Pass 4 live resize `1440px → 390px` verified) |
| **`14-Day Activity History` (`DashboardPage.jsx`)** | `left: -24` margin with missing `YAxis` clipped leftmost `"11-21"` X-axis label (`"21"`/`"-21"`/`"1"`) and omitted Y-axis numbers. | Added `<YAxis width={28} allowDecimals={false} />`, adjusted chart margin (`left: -8`), and added X-axis `padding={{ left: 10, right: 6 }}`. | **Fixed & Verified** (Pass 3: Y-axis ticks `0,2,4,6,8` & `"11-21"` unclipped) |
| **Header, Hero & Cards (`DashboardLayout`, `DashboardPage`, `PublicProfilePage`, `BongoCatCoder`)** | `"Search platform or jump..."` truncated; generic `"Student"` pill; `"Welcome back, Dr."` split honorific; borderless `Solve DSA` button; fake underline on non-link weak topic; `"1 Sessions Evaluated"`, `"1 mocks"`; `/u/:username` desktop header misaligned & tight 360px footer; `BongoCatCoder` paw overlapped `"CONNECTED"`. | Shortened trigger text + widened pill (`Dr. Arthur Pendelton` + role badge); `getGreetingName` preserves honorific prefixes (`Dr. Arthur`); `variant="secondary"` on `Solve DSA`; removed underline & labeled `"Also review:"`; pluralized strings; aligned public profile wrapper (`max-w-md`) & `px-4 sm:px-6` footer; relocated `CONNECTED` badge into top-right IDE header. | **Fixed & Verified** (Passes 3–4 across Light & Dark themes) |
| **Disabled Buttons (`Button.jsx`)** | Disabled `primary` buttons (`Send`, `Reply`, `Post Reply`, consent CTA) washed out into low-contrast white on pale orange. | Added explicit high-contrast disabled surface (`disabled:bg-surface-200 disabled:text-surface-700` light / `dark:disabled:bg-surface-700 dark:disabled:text-surface-200`). | **Fixed & Verified** (Pass 4: Light & Dark disabled buttons crisp) |
| **Register Tablet Layout (`PublicLayout.jsx`)** | Two-column hero split stayed active at `768px` (`md:`), squeezing `University / College` & `Branch` inputs (`"MIT / Stanfor"`, `"Computer Sc"`). | Raised two-column split breakpoint from `md:` to `lg:` (`1024px+`), giving `768×1024` the spacious single-column card. | **Fixed & Verified** (Pass 3 at `768×1024`) |
| **Coding (`CodingCataloguePage.jsx`, `ProblemSolvePage.jsx`)** | Only 20 of 26 problems loaded (`HARD: 0`); tablet `"CATALOGUE RES..."` & sort clipping; `"1 Samples"`; raw `` `nums` `` backticks in statements; nested interactive button role. | Cursor-paginated `res.pagination \|\| res.meta` up to 5 pages (loads all 26 incl. 2 Hard); wrapped `MetricItem` labels cleanly; widened sort select; singularized `"1 Sample"`; separated title `<Link>` from `Solve` `<Button>`; formatted inline backticks as styled `<code>` spans. | **Fixed & Verified** (Pass 4: 26 problems, `HARD: 2` visible in unfiltered list) |
| **Academics (`AcademicsPage.jsx`, `SubjectDetailWorkspace.jsx`)** | Branch `<select>` clipped `"Computer Science and Engi..."`; KPI showed `"Computer"`; mobile Semester `"Current"` pill clipped at edge; resource title cut off mid-word. | Widened Branch `<Select>` (`sm:w-80`); mapped concise branch codes (`CSE`, `IT`, `ECE`, `ME`); wrapped Semester pills cleanly on `< sm`; allowed 2-line resource titles (`line-clamp-2`). | **Fixed & Verified** (Pass 3 & Pass 4 `1440px`/`390px`) |
| **AI Assistant (`AiAssistantPage.jsx`)** | `768×1024` pushed composer off-screen with ~1px bottom nav clearance; duplicate citations + raw `t_cs401_1` IDs + `"·"` wrapping; `390×844` horizontal stream scrollbar. | Balanced mobile/tablet flex height above bottom nav (`h-[calc(100dvh-9.5rem)]`); deduped citations & stripped internal `t_*` IDs; added `overflow-x-hidden` on stream & `resize-none` on aligned textarea. | **Fixed & Verified** (Pass 3 & Pass 4 across `1440px`, `768px`, `390px`) |
| **GATE & CBT (`GateNotesReader.jsx`, `GateCataloguePage.jsx`, `GateTestPage.jsx`)** | `GateNotesReader` rendered behind `DashboardLayout` header/sidebar (`animate-fade-in` stacking context); rendered `"q → ∈fty"`, raw `*...*` & `$...$`/`_{...}` delimiters; 41-pill horizontal overflow; Calculator backspace missing `aria-label`; staggered mobile footer buttons & no exam `ThemeToggle`. | Portaled `GateNotesReader` to `document.body` (`z-[70]`); ordered `\infty → ∞` ahead of word-bounded `\in`, parsed italic `*...*` & stripped `{...}`/`$` math wrappers; added topic show-all toggle; added `ThemeToggle`, `Backspace` aria-label, and `grid-cols-2` mobile CBT footer. | **Fixed & Verified** (Pass 3 & Pass 4) |
| **Interviews (`InterviewHubPage.jsx`, `InterviewSessionPage.jsx`)** | `"1 Exchanges"`; `"HR"` badge mismatch; `"2 Evaluated"` contradicted `"— Average Readiness"`; EON dog box showed background contrast seam; no mobile host status above fold. | Singularized `"1 Exchange"`; aligned `MODE_LABELS` (`Behavioral`); clarified pending scorecard subtitles; matched light/dark studio frame for `InterviewDogPlayer`; added `Host: Standby/Speaking` badge in mobile sub-header. | **Fixed & Verified** (Pass 3) |
| **Community (`CommunityForumPage.jsx`, `PostDetailPage.jsx`)** | `"Career Advice"` category clipped to `"Care"`; raw `**` asterisks in excerpt; nested `button` roles inside `<Card>`; unbordered/unmarked required details field. | Wrapped category chips (`flex-wrap`); added `stripMarkdownExcerpt`; turned title into semantic `<Link>` cleanly outside `<Card>` nesting; added sibling `*` on required details & `resize-none` composers. | **Fixed & Verified** (Pass 3) |
| **Admin (`AdminStudioPage.jsx`, `Tabs.jsx`)** | `Users & Alumni` tab clipped (`"Users & Al"`) or scrolled off-screen; only 20 of 26 problems shown; `"1 Questions"`, `"1 Seniors"`, raw role enum labels, `@user` fallback, double parens `"Verified Alumni (Google (SDE-2))"`; action button/header clipped ~12px at `1440px`. | Enabled wrapping `<TabsList wrap>` + `scrollIntoView`; passed `limit: 100` for full 26 problems/users; Title Cased badges & pluralized strings; humanized role labels; replaced `(Company)` parens with `· Company` & `Staff` status; shortened header to `"Actions"` + `max-w` email truncation + `id`/`name` on role selects. | **Fixed & Verified** (Pass 5: all 5 rows + `Verify Alumni` / `Edit Alumni` fit 100% unclipped at `1440×900` with 0 DevTools form warnings) |

---

## 4. Remaining Known Constraints & External / Backend Items

1. **Initial Unauthenticated `/login` `401` on `/auth/refresh`:** `AuthContext` probes `POST /api/v1/auth/refresh` on initial cold visit because refresh tokens live in `HttpOnly` cookies (expected anonymous state check; intentionally kept so OAuth cookie redirects remain intact).
2. **Backend Seed Content Discrepancies (Out of Frontend Scope):**
   - `Profile` DevTools & API scores on seed data: `"Test Attempts"` GATE sample seed records `"0/3"` on a card marked `"25 Marks"`, Mock Interview seed has `Evaluated: 2` without numeric `overallScore`, Community feed post 4 reports `repliesCount: 2` while only 1 reply document exists in DB, AI Assistant seed `"TCP Congestion Control & Fast Retransmit"` stores interview-flavored prompt text, and `/academics` renders both `CS203` (MIT) and `CS-CS203` (IIT) curriculum entries.
   - `Assessments`: Card subject code badge (`CS301`) differs from title prefix (`CS304`) in seeded records.
   - `/coding/solve/two-sum`: Running untouched starter Python code returns simulated `"2/2 Passed"` from Judge0 offline fallback mock on local backend.
3. **Monaco Editor Internal Textarea Warning:** DevTools still flags 1 third-party `<textarea>` injected internally by `@monaco-editor/react` without `id`/`name`.
4. **Narrow Mobile Admin Tables (`360px` / `390px` / `768px`):** `Users & Alumni` and `Problems` remain inside horizontal `overflow-x-auto` table wrappers on narrow screens (`<= 768px`) so the page itself has zero horizontal overflow (`1440×900` fits 100% natively without internal scrolling).
5. **Minor Trade-offs & Unautomated Checks:**
   - Long email+handle (`student@engineeros.dev · @alexjohnson`) truncates cleanly with tooltip ellipsis (`@alexjoh...`) at `1440×900` to keep action buttons 100% visible without horizontal scroll.
   - Light -> Dark instant toggle on `/dashboard` briefly replays Recharts bar mount animation on theme switch.
   - Server-side test suite (`npm run test:server`) and automated Lighthouse/axe-core browser scoring were not executed in this phase.

