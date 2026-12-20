# UpadhiSathi AI — Phase-2 (VoxGramin · HWA26-8BKP)

**HackWithAditya 2026 · National Level 48-Hour Hackathon · 18–20 Dec 2026**  
Multilingual MGNREGA work demand, attendance tracking, wage-delay prediction, delay compensation, grievance filing/closure, RBAC security, audit logging, and accessible Telugu/Hindi/English voice assistant.

> **Disclaimer:** Uses **demo data only** modeled on `nrega.nic.in` public report formats. No real money, real Aadhaar numbers, or real personal data.

---

## One-Page Architecture Diagram

```mermaid
flowchart LR
  U["Worker / Mate / Officer / Admin\n(360px Mobile PWA · EN / TE / HI)"] --> SW["Service Worker\n(Offline & 2G Cache)"]
  SW --> UI["Accessible Frontend\n(WCAG AA · Auto-TTS · 5-step Tour)"]
  UI --> API["Node.js HTTP API Server\n(Security Headers · Allowlist Static)"]
  API --> SEC["Security Middleware\n(scrypt · HS256 JWT · RBAC 403 · Rate Limit 429)"]
  SEC --> CORE["Shared Core Logic (js/core.js)\nWages · 15-day Delay · FTO Predictor\nIntent Classifier · Auto-Categorizer"]
  SEC --> DB["Persistent Store (data/db.json)\nUsers · Attendance · Work Demands\nFTO Payments · Complaints · Notifications · Audit Log"]
  DB --> VD["Village Sample Dataset\n(data/village-mgnrega-sample.json)"]
```

---

## One-Command Setup

### Option A: Local Script (Node.js 18+)
- **Windows:**
  ```powershell
  .\start.ps1
  ```
- **Linux / macOS:**
  ```sh
  sh start.sh
  ```
- **Direct npm:**
  ```sh
  cp .env.example .env
  npm start
  ```
Open **http://localhost:3000** in Chrome (for Web Speech API voice input).

### Option B: Docker Compose
```sh
docker compose up --build
```

> **Note:** Zero external runtime npm packages are required — uses only Node.js built-ins (`http`, `crypto`, `fs`, `node:test`).

---

## Environment Variables (`.env.example`)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Server port |
| `HOST` | `0.0.0.0` | Bind address |
| `JWT_SECRET` | *(generate random)* | HMAC-SHA256 signing secret (kept strictly in `.env`) |
| `JWT_TTL_SECONDS` | `28800` | Token expiry (8 hours) |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate-limit window in ms |
| `RATE_LIMIT_MAX` | `60` | Max API requests per window |
| `RATE_LIMIT_AUTH_MAX` | `10` | Max login attempts per window |
| `RATE_LIMIT_VOICE_MAX` | `20` | Max voice queries per window |
| `DATA_FILE` | `./data/db.json` | Persistent JSON store path |
| `DEMO_*_PASSWORD` | see `.env.example` | Used only when seeding fresh `db.json`; stored hashed with `scrypt` |
| `MGNREGA_DAILY_WAGE_RATE` | `300` | Notified daily wage rate (₹) |
| `MGNREGA_MAX_DAYS_PER_FY` | `100` | Guaranteed work days per FY |
| `MGNREGA_DELAY_THRESHOLD_DAYS` | `15` | Statutory payment delay threshold |
| `MGNREGA_COMPENSATION_RATE_PER_DAY` | `0.0005` | 0.05% unpaid wage per day beyond 15 days |

---

## Demo Accounts (4 Roles · RBAC Enforced)

| Role | Mobile | Default Password | Permissions |
|---|---|---|---|
| **Worker** | `9876543210` | `Worker@123` | Own dashboard, job card update, work demand, voice Q&A, file/track own complaints |
| **Mate / Supervisor** | `9876543211` | `Mate@123` | View village workers (masked fields), record daily attendance (`P`/`M`/`N`), view demands |
| **Officer** | `9876543212` | `Officer@123` | View/respond/close/reject grievances (auto-notifies worker < 1 min), refresh village data |
| **Admin** | `9876543213` | `Admin@123` | Full audit log, system stats, RBAC & `429` rate-limit test console, dataset refresh |

---

## Automated Tests & Benchmarks

```sh
# Run unit tests + full E2E API integration test
npm test

# Run tests with code coverage report (Node.js 18+/20+)
npm run test:coverage

# Evaluate R2 intent recognition accuracy on 40 multilingual utterances (target >= 85%)
npm run eval:intents

# Benchmark R2/NFR voice API latency (target < 4000 ms)
npm run bench
```

---

## API Overview & RBAC Matrix

| Endpoint | Method | Allowed Roles | Notes |
|---|---|---|---|
| `/api/health` | `GET` | Public | Liveness check |
| `/api/auth/login` | `POST` | Public (rate-limited) | Verifies `scrypt` hash, sets `HttpOnly` JWT cookie + Bearer token |
| `/api/auth/logout` | `POST` | Authenticated | Clears cookie + logs audit |
| `/api/worker/dashboard` | `GET` | All roles | Workers strictly restricted to own data (`403` otherwise) |
| `/api/worker/job-card` | `PUT` | `worker` | Validates job card format + audit log |
| `/api/work-demands` | `POST` | `worker` | Creates work demand with date validation |
| `/api/workers` | `GET` | `mate`, `officer`, `admin` | Masks mobile & job card numbers |
| `/api/attendance` | `POST` | `mate`, `admin` | `403` for `worker` & `officer`; notifies worker |
| `/api/complaints` | `POST` | `worker` | Auto-categorizes voice transcript; instant notification |
| `/api/complaints/:id` | `PATCH` | `officer`, `admin` | `403` for `worker` & `mate`; notifies worker < 1 min |
| `/api/voice/ask` | `POST` | Authenticated | Rate-limited; returns intent, confidence, answer, `latencyMs` |
| `/api/village-data` | `GET` | Authenticated | Public sample MGNREGA village dataset |
| `/api/village-data/import` | `POST` | `officer`, `admin` | Refreshes dataset + logs audit |
| `/api/admin/audit-logs` | `GET` | `admin` | `403` for all other roles |
| `/api/admin/stats` | `GET` | `admin` | System counts |
| `/api/test/ping` | `GET` | Public | Low-threshold endpoint (5/min) to demo HTTP `429` |

---

## Phase-2 Requirements Coverage (42 / 42 Points)

- **R1 (10 pts):** Job card registration, work demand by dates, mate attendance entry, dynamic `days × ₹300` wage calculation, automatic `> 15 days` delay flag.
- **R2 (9 pts):** Telugu/Hindi/English + Romanized voice Q&A (including *"how many days left?"* = `100 - worked`), 40-utterance evaluator (`>= 85%`), FTO stage delay predictor with reasons, `0.05%/day` compensation calculator.
- **R3 (7 pts):** Voice complaint transcription + auto-categorization, complaint ID + instant notification delivery (`< 1 min` timestamped), officer respond/close desk, imported village MGNREGA sample dataset.
- **R4 (7 pts):** 4 roles with HTTP `403` RBAC checks, strict input validation, HTTP `429` rate limiting, `scrypt` hashed passwords, `.env` secrets, masked sensitive fields, allowlisted static files, admin audit log.
- **R5 (5 pts):** Full EN/TE/HI translations (zero hard-coded English on main screens), auto-TTS for key alerts/answers, 360px no-horizontal-scroll layout, WCAG AA dark/light contrast, ARIA labels/landmarks, 5-step replayable onboarding.
- **NFR (4 pts):** Service Worker offline/2G cache, voice latency benchmark (`< 4s`), automated unit + E2E tests with coverage command, `docker-compose.yml` + `start.ps1` / `start.sh` one-command setup.

---

## Suggested Mentor Connect Demo Flow

1. **MC-2 (R1 & R2):** Login as Worker → demand work → login as Mate → record attendance → back to Worker → show updated wage due + `>15 days` delay flag + FTO stage reasons + compensation → ask Telugu voice questions (*"ఇంకా ఎన్ని రోజులు మిగిలాయి?"*, *"నా చెల్లింపు ఎప్పుడు వస్తుంది?"*) → run `npm run eval:intents`.
2. **MC-3 (R3 & R4):** Worker files voice complaint (auto-categorised!) → login as Officer → respond & close → Worker sees updated status + notification latency `< 1 min` → login as Admin → click **Test 403**, **Trigger 429**, show **Audit Log**.
3. **MC-4 (R5 & NFR):** Switch to Telugu & Hindi → hear TTS alert → test at 360px mobile width → replay onboarding tour → run `npm run test:coverage` and `npm run bench`.
