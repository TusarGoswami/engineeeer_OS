# EngineerOS — Security Review & Hardening Audit (Phase 3)

**Audit Date:** December 4, 2026  
**Scope:** Authentication, RBAC, XSS/input safety, upload/file serving, CORS/headers, secret hygiene, and runtime validation.

---

## 1. Security Architecture Summary (Verified in Codebase)

| Control Area | Verification Result | Key Implementation References |
|---|---|---|
| **Token Storage & Cookie Transport** | Access JWT held solely in JavaScript module memory (`inMemoryAccessToken`, not `localStorage`/`sessionStorage`). 7-day refresh token stored in `httpOnly`, `sameSite: 'strict'`, `secure` (`production`) cookie. | [api.js](../client/src/services/api.js), [auth.controller.js](../server/src/modules/auth/auth.controller.js) |
| **Refresh Token Rotation & Reuse Detection** | Refresh tokens stored hashed (`SHA-256`), claimed atomically (`findOneAndUpdate`), and revoked by token family on reuse detection. Client coalesces simultaneous 401 refreshes across Axios & SSE `fetch` callers and clears React auth state cleanly on session expiration. | [token.service.js](../server/src/modules/auth/token.service.js), [api.js](../client/src/services/api.js), [ai.service.js](../client/src/services/ai.service.js), [AuthContext.jsx](../client/src/features/auth/AuthContext.jsx) |
| **RBAC & Route Authorization** | All admin APIs enforce `requireAuth` + `requireRole('contentAdmin', 'platformAdmin')`; user/role/alumni governance routes restrict further to `requireRole('platformAdmin')`. Faculty assessment signal moderation restricts to `'contentAdmin' \| 'platformAdmin'`. Frontend `<ProtectedRoute>` mirrors role checks cleanly. | [admin.routes.js](../server/src/modules/admin/admin.routes.js), [assessments.routes.js](../server/src/modules/assessments/assessments.routes.js), [rbac.js](../server/src/middleware/rbac.js), [ProtectedRoute.jsx](../client/src/components/ProtectedRoute.jsx) |
| **XSS & Markdown Link Sanitization** | `0` occurrences of `dangerouslySetInnerHTML`, `eval(`, `new Function(`, or direct `innerHTML` assignment across `client/src/**`. AI Markdown renderer renders React nodes and validates link schemes (`/^(https?:\/\/\|\/)/i`, blocking `javascript:` / `data:` URLs). | [MarkdownMessageRenderer.jsx](../client/src/features/ai-assistant/components/MarkdownMessageRenderer.jsx) |
| **Hidden Test Cases & Exam Integrity** | Public coding catalogue/slug queries never expose hidden test cases (`CodingTestCase` segregated from `CodingProblem`). GATE and assessment attempt retrieval strips answer keys/explanations during active attempts. | [codingProblem.model.js](../server/src/modules/coding/codingProblem.model.js), [coding.service.js](../server/src/modules/coding/coding.service.js), `gate.test.js` |
| **File Uploads & Local Storage Safety** | Avatar uploads enforce `3 MB` multer limit, magic-byte sniffing (`validateImageMagicBytes` for JPEG/PNG/WebP), and `sharp` re-encoding (`512×512`/`128×128` WebP) stripping EXIF/GPS metadata. `LocalStorageAdapter._getFilePath` strips directory traversal via `path.basename`. | [upload.js](../server/src/middleware/upload.js), [magicBytes.js](../server/src/utils/magicBytes.js), [user.service.js](../server/src/modules/users/user.service.js), [local.storage.js](../server/src/integrations/storage/local.storage.js) |
| **Secret & Environment Governance** | `git ls-files "*env*"` confirms zero `.env` secret files are tracked (`server/.env` is gitignored). `server/src/config/env.js` rejects default `JWT_*` / `COOKIE_SECRET` values in `NODE_ENV=production`. | [.gitignore](../.gitignore), [env.js](../server/src/config/env.js), [server/.env.example](../server/.env.example) |

---

## 2. Vulnerabilities / Gaps Identified & Hardened in Phase 3

1. **Refresh Rotation Race Between Axios & Fetch SSE + Stale Expired UI Session:**
   - *Risk:* Simultaneous `401` responses on normal API calls and `aiService.streamAssistant` could trigger concurrent `/auth/refresh` POSTs with the same cookie (risking false reuse revocation in `TokenService`), and failed mid-session refreshes cleared `inMemoryAccessToken` without clearing `AuthContext` `user`.
   - *Fix:* Implemented shared single-flight `refreshSession()` mutex + `AUTH_SESSION_EXPIRED_EVENT` in [api.js](../client/src/services/api.js), wired [ai.service.js](../client/src/services/ai.service.js) through `refreshSession()`, and subscribed in [AuthContext.jsx](../client/src/features/auth/AuthContext.jsx).
2. **Non-String `sourceCode` TypeError (`500`) in Code Execution Endpoints:**
   - *Risk:* Sending `{ sourceCode: { ... } }` bypassed truthiness checks and crashed `Buffer.byteLength(sourceCode, 'utf8')` with a `TypeError` (500).
   - *Fix:* Enforced `typeof sourceCode !== 'string' || sourceCode.trim().length === 0` before byte-length checks in [coding.service.js](../server/src/modules/coding/coding.service.js).
3. **Unhandled `CastError`, Malformed JSON `SyntaxError`, and Unimported `BadRequestError` in GATE Submissions:**
   - *Risk:* Invalid `:id` / `?cursor=` params and broken JSON payloads reached the catch-all 500 handler, and `GateService.submitAttempt` referenced `BadRequestError` without importing it (`ReferenceError` 500 on non-array `answers`).
   - *Fix:* Normalized `CastError` and `SyntaxError` to `400 Bad Request` (`INVALID_ID`, `INVALID_JSON`) in [error.js](../server/src/middleware/error.js), and imported `BadRequestError` in [gate.service.js](../server/src/modules/gate/gate.service.js) (verified clean via `eslint server/src/ --max-warnings=0`).
4. **File Namespace Isolation & MIME Sniffing Headers:**
   - *Fix:* Tightened `GET /api/v1/users/avatar/:key` to positive `avatar_` / `thumb_` key prefix allowlisting ([user.controller.js](../server/src/modules/users/user.controller.js)), added `X-Content-Type-Options: nosniff` on served files, and added `Content-Disposition: attachment` for `application/octet-stream` academic resources ([academics.controller.js](../server/src/modules/academics/academics.controller.js)), plus Nginx security headers ([nginx.conf](../nginx/nginx.conf)).

---

## 3. Residual Security Risks & Tooling Notes

- **`npm audit` Network Constraint:** Running `npm audit` inside the sandbox failed cleanly with `getaddrinfo ENOTFOUND registry.npmjs.org` because external network requests are disabled in sandbox mode; run `npm audit --omit=dev` in CI or an online shell before release.
- **Docker Compose Default Secret Fallbacks (`docker-compose.yml`):** Lines 36–38 & 78–80 provide non-empty fallback strings (`engineeros-docker-compose-*-2026`) so local Compose boots cleanly out of the box; **production deployments MUST override `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `COOKIE_SECRET` with high-entropy secrets via environment/secret manager.**
- **Express CSP Flag:** `helmet` in [server/src/app.js](../server/src/app.js) sets `contentSecurityPolicy: false` (since API JSON and separate Nginx frontend handle rendering); configure strict `Content-Security-Policy` headers at the Nginx / CDN edge matching Google Fonts & OAuth providers.
- **Automated Security & RBAC Verification:** New adversarial test cases are verified in [reliabilityAndSecurity.test.js](../server/src/middleware/__tests__/reliabilityAndSecurity.test.js) and [reliability.test.jsx](../client/src/services/__tests__/reliability.test.jsx).

