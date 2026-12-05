<div align="center">

# EngineerOS

**The Complete Operating System for Engineering Students**

[![CI Pipeline](https://github.com/TusarGoswami/engineeeer_OS/actions/workflows/ci.yml/badge.svg)](https://github.com/TusarGoswami/engineeeer_OS/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

_Academics · DSA Coding Sandbox · GATE CBT · Proctored Exams · AI Assistant · Mock Interviews · Engineer Card_

</div>

---

## What's Inside

| Module                          | Key Capabilities                                                                                                                                                                          |
| :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Coding Platform**             | Monaco Editor (`Ctrl+Enter` Run / `Ctrl+Shift+Enter` Submit), custom stdin, BullMQ grading, and real multi-language execution (**Python 3, Node.js 20, C++17, Java 17**) in `judge0-stub` |
| **GATE CBT Hub**                | Timed MCQ/MSQ/NAT mocks, Virtual Scientific Calculator, revision notes, isolated exam mode, and **3-strike fullscreen/tab violation auto-submit**                                         |
| **Proctored Assessments**       | Webcam + screen-share pre-flight, server-enforced schedules & 30s autosave, locked exam shell (no sidebar escape), and **3-strike auto-submit**                                           |
| **Academics & AI Assistant**    | Branch/semester syllabus tracker, PDF/notes uploads (Local or Cloudinary), and SSE-streaming curriculum AI chat                                                                           |
| **Mock Interviews & Community** | Voice-enabled AI interviews with rubric scorecards, plus senior/alumni Q&A with atomic upvotes and accepted answers                                                                       |
| **EngineerOS Card & Admin**     | 365-day heatmap, timezone streaks, deterministic badges, shareable `/u/:username` PNG card, and Faculty/Admin Studio                                                                      |

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, TanStack Query, React Router 6, Monaco Editor, Lottie Web
- **Backend:** Node.js 20 (ESM), Express, Mongoose, Zod, BullMQ, Sharp, Pino
- **Infra:** MongoDB 7.0 (`rs0` replica set), Redis 7, Nginx (30 MB uploads, SSE enabled), Docker Compose

---

## Quick Start

### 1. Docker Compose (Recommended)

```bash
git clone https://github.com/TusarGoswami/engineeeer_OS.git
cd engineeeer_OS

cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Before starting containers, update `.env` with strong random values (>= 32 characters) for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `COOKIE_SECRET` (required in production Compose mode).

```bash
# Local dev (auto-loads docker-compose.override.yml to expose ports 5000, 27017, 6379, 2358)
docker compose up -d --build
docker compose exec api node src/utils/seed.js

# Locked-down mode (exposes ONLY Nginx on port 80; internal services stay private)
docker compose -f docker-compose.yml up -d --build
```

Open **`http://localhost`** (API health check via Nginx: `http://localhost/healthz`, or `http://localhost:5000/healthz` when `docker-compose.override.yml` is active).

#### Optional: Temporary External Demo via `ngrok`

To share a running local Docker stack externally during a capstone demo:

```bash
ngrok http 80
```

If testing CORS-sensitive routes or OAuth callbacks over the tunnel, temporarily set `CLIENT_URL` in `.env` to your `https://<id>.ngrok-free.app` URL and recreate `api` (`docker compose up -d api`).

### 2. Local Development

```bash
npm install
npm run seed
npm run dev
```

- **App:** `http://localhost:3000` · **API:** `http://localhost:5000`

---

## Tests & Build

```bash
npm run test:server          # 19 suites · 97 tests
npm run test:client          # 13 suites · 64 tests
npm run build --workspace=client
```

---

## Contributors

- **Tusar Goswami** · [@TusarGoswami](https://github.com/TusarGoswami) · [tusarg937@gmail.com](mailto:tusarg937@gmail.com)
- **Adarsh Arya** · [adarsharya7073@gmail.com](mailto:adarsharya7073@gmail.com)
- **Tek Narayan Yadav** · [@Narayan03-t](https://github.com/Narayan03-t) · [guddu20768@gmail.com](mailto:guddu20768@gmail.com)
- **Shivam Sharma** · [@ShivamSharma88](https://github.com/ShivamSharma88) · [shivam.sharmaa247@gmail.com](mailto:shivam.sharmaa24720768@gmail.com)
