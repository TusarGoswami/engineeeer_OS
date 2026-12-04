# EngineerOS — Performance & Bundle Audit (Phase 3)

**Audit Date:** December 4, 2026  
**Target:** [client/package.json](../client/package.json) · [vite.config.js](../client/vite.config.js) · [router.jsx](../client/src/app/router.jsx) · [nginx.conf](../nginx/nginx.conf)

---

## 1. Root Cause Investigation (`838.30 kB` Baseline Entry Chunk)

Before Phase 3 optimizations, Vite reported an oversized `index-DOdyCUSk.js` bundle (`838.30 kB`, gzip `216.33 kB`) and generated eager `<link rel="modulepreload">` tags on first paint:

1. **Un-split Routing (`client/src/app/router.jsx`):** All 21 page components (including `ProblemSolvePage` with `@monaco-editor/react`, `AdminStudioPage`, `GateTestPage`, `AssessmentTakePage`, `InterviewSessionPage`, `GateCataloguePage` with `gateNotesData.js`, and `ProfilePage`) were imported statically at top level, forcing every feature module into the main entry chunk.
2. **Rollup `manualChunks` Leak (`client/vite.config.js`):** Isolating `'vendor-charts': ['recharts']` without pinning shared tiny utilities (`clsx`, `tailwind-merge`) caused Rollup to place `clsx` inside `vendor-charts`. Because entry UI primitives (`Badge`, `Button`, `DashboardLayout`) imported `clsx` from `vendor-charts`, `dist/index.html` preloaded the entire `394.51 kB` Recharts bundle even on `/login` and `/register`.
3. **Eager Heavy Feature Modals & Helpers:** `CardExportModal` statically imported `html-to-image` (`34.64 kB`), `AvatarCropperModal` imported `react-easy-crop` (`32.34 kB`), and `GateCataloguePage` / `GateResultPage` statically imported `GateNotesReader` (`14.22 kB`).
4. **Unused Static Media:** An unreferenced `2,111,883`-byte animation (`Gemini_Generated_Gif_moa6xmoa6xmoa6xm.gif`) remained inside `client/src/assets/`.

---

## 2. Implemented Optimizations

| Optimization | Files Changed | Mechanism |
|---|---|---|
| **Route-level `React.lazy` code splitting** | [router.jsx](../client/src/app/router.jsx), [RouteFallback.jsx](../client/src/components/RouteFallback.jsx), [DashboardLayout.jsx](../client/src/layouts/DashboardLayout.jsx), [PublicLayout.jsx](../client/src/layouts/PublicLayout.jsx) | Converted all 21 route pages to `React.lazy` (`lazyRoute`) behind `<Suspense>` boundaries (`ErrorBoundary` + accessible `<RouteFallback>`). |
| **Vendor chunk boundary cleanup** | [vite.config.js](../client/vite.config.js) | Added `'clsx'` and `'tailwind-merge'` to `vendor-react`, breaking `vendor-charts` (`recharts`) out of `dist/index.html` initial preloads; added `preview.proxy` for `/api`. |
| **On-demand PNG/clipboard export** | [CardExportModal.jsx](../client/src/features/profile/components/CardExportModal.jsx) | Replaced top-level `import { toPng, toBlob } from 'html-to-image'` with dynamic `await import('html-to-image')` inside export click handlers. |
| **On-demand Avatar Cropper modal** | [ProfilePage.jsx](../client/src/features/profile/ProfilePage.jsx) | Lazy-loaded `AvatarCropperModal` (`react-easy-crop`) only when `isCropperOpen` is true. |
| **Lazy GATE Cheatsheet Reader + tab prewarm** | [GateCataloguePage.jsx](../client/src/features/gate/GateCataloguePage.jsx), [GateResultPage.jsx](../client/src/features/gate/GateResultPage.jsx) | Lazy-loaded `GateNotesReader` on demand and pre-warmed chunk loading when switching to the *Revision Notes & Formulas* tab. |
| **Unused asset & reverse-proxy cache hygiene** | [nginx.conf](../nginx/nginx.conf) | Removed unreferenced `2.11 MB` `Gemini_Generated_Gif_moa6xmoa6xmoa6xm.gif`; configured immutable 1-year caching for `/assets/` and `no-cache, no-store, must-revalidate` for SPA `index.html`. |

---

## 3. Measured Before vs. After Production Build (`vite build`)

| Artifact / Chunk | Before Phase 3 | After Phase 3 (`task-6296`) | Change |
|---|---:|---:|---|
| **Main Entry JS (`index-*.js`)** | `838.30 kB` (`216.33 kB` gz) | **`86.18 kB`** (`22.79 kB` gz) | **`-89.7%` raw (`-752.12 kB`) / `-89.5%` gz** |
| **`dist/index.html` preloaded charts** | Yes (`vendor-charts`, `394.51 kB`) | **No** (loaded only on chart routes) | **`-394.15 kB` removed from boot path** |
| **`vendor-react-*.js`** | `208.75 kB` | `237.04 kB` (`76.62 kB` gz) | Includes shared `clsx` + `tailwind-merge` |
| **`vendor-query-*.js`** | `100.98 kB` | `100.98 kB` (`34.53 kB` gz) | Isolated TanStack Query + Axios |
| **`vendor-charts-*.js` (`recharts`)** | `394.51 kB` | `394.15 kB` (`108.58 kB` gz) | Lazy-loaded on `/dashboard` & `/interviews` only |
| **`lottie_light.min-*.js`** | `168.61 kB` | `168.61 kB` (`48.09 kB` gz) | Lazy-loaded on `/dashboard` & `/ai-assistant` only |
| **`AdminStudioPage-*.js`** | In entry chunk | `51.66 kB` (`12.06 kB` gz) | Isolated to admin role `/admin` |
| **`ProblemSolvePage-*.js` + Monaco loader** | In entry chunk | `46.31 kB` + `13.75 kB` | Isolated to `/coding/solve/:slug` |
| **`InterviewSessionPage-*.js` + Dog WebP assets** | JS in entry chunk | `38.09 kB` JS + `793.55 kB` / `29.70 kB` WebP | Isolated to `/interviews/:id` |
| **`AssessmentTakePage-*.js`** | In entry chunk | `34.16 kB` (`9.35 kB` gz) | Isolated to `/assessments/take/:id` |
| **`html-to-image` (`index.esm-*.js`)** | Bundled with callers | `34.64 kB` (`12.56 kB` gz) | Loaded only on PNG/Clipboard export click |
| **`AvatarCropperModal-*.js` (`react-easy-crop`)** | In `ProfilePage` | `32.34 kB` (`9.99 kB` gz) | Loaded only when opening avatar cropper |
| **`GateTestPage-*.js` / `GateNotesReader` / `gateNotesData`** | In entry chunk | `25.95 kB` / `14.22 kB` / `22.14 kB` | Isolated to `/gate*` routes & reader open |
| **CSS Entry (`index-*.css`)** | `98.18 kB` (single file) | `85.48 kB` + split modal/page CSS | `ProfilePage`, `InterviewSessionPage`, `CardExportModal` CSS split |

### Runtime Network & Chrome Performance Verification

Verified on `vite preview` (`http://localhost:4173`) in real Chrome DevTools (`4f063b4e`):
- On `/login` hard reload, only `index-*.js`, `vendor-react`, `vendor-query`, `index-*.css`, `LoginPage`, `OAuthButtons`, and icon chunks loaded; `vendor-charts`, `lottie_light`, Monaco, Admin, and GATE chunks were **not** requested.
- Navigating `/register` -> `/dashboard` -> `/coding` dynamically fetched route and widget chunks cleanly (`DashboardPage`, `vendor-charts`, `lottie_light`, `CodingCataloguePage`) with HTTP `200`/`304` and zero chunk-load errors.
- Chrome Performance Trace on `http://localhost:4173/login` (`NAVIGATION_0`): **LCP = `940 ms`** (`TTFB = 18 ms`, `Render delay = 921 ms`), **CLS = `0.04`** (`0.031` in Lighthouse).

