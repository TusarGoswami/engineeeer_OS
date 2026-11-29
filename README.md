# EngineerOS — The Complete Operating System for an Engineering Student

[![CI Pipeline](https://github.com/TusarGoswami/engineeeer_OS/actions/workflows/ci.yml/badge.svg)](https://github.com/TusarGoswami/engineeeer_OS/actions/workflows/ci.yml)
[![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**EngineerOS** is a unified, production-grade full-stack platform built for engineering students. It brings together academic syllabus tracking, competitive coding (DSA) with real sandboxed code execution, GATE CBT mock exams, webcam/screen-proctored assessments, AI-assisted learning and mock interviews, senior/alumni Q&A mentorship, and a shareable EngineerOS Profile Card.

---

## 1. Core Features & Modules

- **Authentication & OAuth 2.0**: Email/password auth with Argon2 hashing, rotating JWT refresh tokens with reuse detection, 5-attempt account lockout with automatic expiry reset, and **Google + GitHub OAuth 2.0** (with verified email enforcement and local demo fallback).
- **Coding Platform & Multi-Language Sandbox**: Monaco Editor with `Ctrl+Enter` (Run) / `Ctrl+Shift+Enter` (Submit), custom stdin testing, BullMQ asynchronous grading, and a containerized **Judge0-compatible sandbox** (`judge0-stub`) compiling and running **Python 3, JavaScript (Node.js 20), C++17 (`g++`), and Java 17 (`openjdk`)** with strict stdout comparison.
- **GATE Hub & CBT Simulator**: Timed GATE mock tests (MCQ, MSQ, NAT) with negative marking, built-in Virtual Scientific Calculator, curated revision notes (`?topic=` deep-link filtering), isolated full-viewport exam mode, and a **centered 3-strike full-screen/tab-switch warning modal** that auto-submits and exits on the 4th violation.
- **Proctored Assessments**: Mandatory webcam + entire-screen-share pre-flight verification, server-authoritative timers and schedule windows (`scheduledStartTime` / `scheduledEndTime` / `allowResumption`), 30-second autosave, isolated exam shell (no sidebar/navigation escape), and **3-strike violation auto-submit**.
- **Academic Hub & Resource Storage**: University/branch/semester syllabus checklists, progress aggregation, and PDF/image/notes upload via **Local Storage** (with MIME-typed serving) or **Cloudinary**.
- **AI Academic Assistant**: Curriculum-grounded Q&A assistant using **Server-Sent Events (SSE)** token streaming with Anthropic Claude or offline mock LLM adapter and interactive Lottie mascot UI.
- **AI Mock Interviews**: Technical, DSA, Project, and HR interview tracks with Web Speech API voice dictation, TTS prompts, and BullMQ-evaluated rubric scorecards.
- **Community & Mentorship Forum**: Categorized Q&A posts, "Ask Senior" tagging, atomic upvotes, accepted solutions, and verified alumni badges.
- **EngineerOS Profile Card & Badges**: Pre-aggregated `ProfileSnapshot`, 365-day activity heatmap, UTC calendar-safe timezone streaks, deterministic badge engine (`streak`, `coding`, `gate`, `interviews`, `community`, `academics`, `alumni_verified`), WebP avatar pipeline, and shareable `/u/:username` public cards with PNG export.
- **Admin & Faculty Studio**: Problem & hidden test-case authoring, proctored assessment builder, integrity review moderation queue, and user role / alumni verification controls.

---

## 2. System Architecture Highlights

- **Modular Monolith**: 13 backend domain modules (`academics`, `admin`, `ai`, `assessments`, `auth`, `coding`, `community`, `dashboard`, `gate`, `notifications`, `profile`, `progress`, `users`).
- **Dual Process Runtime**: Decoupled Express HTTP/SSE API (`server/src/server.js`) and BullMQ background worker (`server/src/worker.js`) with graceful DB/Redis shutdown.
- **Idempotent Event Aggregation**: `ActivityService` pipes domain events through BullMQ into `ProgressSummary` (deduplicated via `processedEventIds`) and `ProfileSnapshot`.
- **Resilient Adapters**: Pluggable integrations for **Judge0**, **Anthropic Claude LLM**, **Storage** (`local` / `cloudinary`), and **Email** (`console` / strict provider checks), plus automatic Redis mock fallback for offline development.
- **Reverse Proxy & Upload Limits**: Nginx (`nginx/nginx.conf`) configured with `client_max_body_size 30m` for academic resource uploads and unbuffered SSE streaming (`proxy_buffering off`).

Comprehensive design documents in `docs/`:

- [System Architecture & Scaling Plan](docs/ARCHITECTURE.md)
- [Architectural Decision Records (ADRs)](docs/DECISIONS.md)
- [Phased Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Production Deployment Checklist](docs/PRODUCTION_DEPLOYMENT_CHECKLIST.md)

---

## 3. Technology Stack

| Domain             | Technology                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Frontend**       | React 18, Vite 6, React Router 6, Tailwind CSS, TanStack Query, React Hook Form + Zod, Monaco Editor, Lottie Web    |
| **Backend**        | Node.js 20, Express (ES Modules), Mongoose, Zod, Pino, Helmet, CORS, Sharp, Express Rate Limit                      |
| **Data & Cache**   | MongoDB 7.0 (Replica Set `rs0` for transactions), Redis 7 (BullMQ Queues, Caching, Rate Limiting)                   |
| **Queue Worker**   | BullMQ (`code-exec`, `ai-feedback`, `progress`, `notifications`)                                                    |
| **Code Sandbox**   | Judge0 API client (Opossum circuit breaker) + Real multi-language Docker execution sandbox (`judge0-stub`)          |
| **AI & Media**     | Anthropic Claude SSE adapter + Mock LLM, Local WebP/File storage + Cloudinary adapter                               |
| **DevOps**         | Docker, Docker Compose, Nginx reverse proxy, GitHub Actions CI                                                      |

---

## 4. Quick Start

### Option A: Docker Compose (Full Stack — Recommended)

Runs the complete topology (`nginx`, `api`, `worker`, `mongo` + `mongo-init`, `redis`, and multi-language `judge0-stub`):

#### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) running

```bash
# 1. Clone repository
git clone https://github.com/TusarGoswami/engineeeer_OS.git
cd Engineer_OS

# 2. Configure root/service environment files (optional for OAuth/LLM keys)
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Build and start all containers
docker compose up -d --build

# 4. Seed realistic DSA problems, subjects, GATE tests, assessments & demo users
docker compose exec api node src/utils/seed.js
```

Access the app at `http://localhost` (via Nginx on port 80) or API directly at `http://localhost:5000/healthz`.

---

### Option B: Local Development (Without Docker for App Processes)

#### Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0
- MongoDB and Redis (or `docker compose up mongo redis judge0-stub -d`)

```bash
# 1. Install monorepo dependencies
npm install

# 2. Configure environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. Seed database
npm run seed

# 4. Start API, Worker, and Vite Client concurrently
npm run dev
```

*(On Windows, you can also use `start-dev.bat`.)*

- **Client**: `http://localhost:3000`
- **API Server**: `http://localhost:5000`
- **Health Check**: `http://localhost:5000/healthz`

---

## 5. Verification & Testing

```bash
# Run linters across all workspaces
npm run lint

# Verify code formatting
npm run format:check

# Run backend unit & integration tests (19 suites, 97 tests with MongoMemoryServer)
npm run test:server

# Run frontend unit & component tests (13 suites, 64 tests with Vitest + Testing Library)
npm run test:client

# Production build validation
npm run build --workspace=client
```

---

## 6. Repository Structure

```
Engineer_OS/
├── client/                     # React 18 + Vite 6 frontend
│   └── src/
│       ├── app/                # Router (isolated exam routes + DashboardLayout), QueryClient
│       ├── assets/             # Lottie animations & static assets
│       ├── components/         # Reusable UI kit (BrandLogo, Modal, Drawer, Avatar, Toast, etc.)
│       ├── features/           # Domain pages (coding, gate, assessments, academics, ai-assistant, interviews, community, profile, admin)
│       ├── layouts/            # DashboardLayout & PublicLayout
│       └── services/           # Axios client (with refresh interceptor) & domain API services
├── server/                     # Express API & BullMQ worker
│   └── src/
│       ├── config/             # Zod env schema, MongoDB, Redis, Pino logger
│       ├── middleware/         # Auth, RBAC, Validation, Upload, Rate Limit, Error handler
│       ├── modules/            # 13 isolated domain modules
│       ├── integrations/       # Judge0, LLM (Anthropic/Mock), Storage (Local/Cloudinary), Email
│       ├── jobs/               # BullMQ queues and worker consumers
│       ├── utils/              # Database seeders (problems, subjects, GATE tests, assessments)
│       ├── server.js           # HTTP API entry point
│       └── worker.js           # Background worker entry point
├── judge0-stub/                # Alpine container running Python 3, Node.js 20, C++17 (g++), Java 17
├── nginx/                      # Nginx reverse proxy config (30m upload limit, SSE support)
├── docs/                       # Architecture, ADRs, Implementation Plans, Deployment Checklist
└── docker-compose.yml          # Full 6-service orchestration
```

---

## 7. Author & Maintainer

Designed and engineered by **Tusar Goswami**

- GitHub: [@TusarGoswami](https://github.com/TusarGoswami)
- Email: [tusarg937@gmail.com](mailto:tusarg937@gmail.com)
- Repository: [https://github.com/TusarGoswami/engineeeer_OS](https://github.com/TusarGoswami/engineeeer_OS)
