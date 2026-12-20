# Deployment Guide — UpadhiSathi AI v2.0

Choose any free-tier cloud option below. **Render.com** is the easiest because it deploys the **full Node.js backend (RBAC `403`, rate-limit `429`, `scrypt`, JWT, audit log) + accessible HTTPS PWA** (HTTPS also enables Chrome Web Speech microphone voice input automatically!).

---

## Option 1: Render.com (Recommended — Free Tier, Full Stack + HTTPS)

1. Push this entire project folder to a **GitHub repository**.
   - Do **not** commit `.env` (already in `.gitignore`).
2. Go to **https://render.com** → sign in with GitHub.
3. Click **New +** → **Blueprint** (or **Web Service**).
   - Select your GitHub repository.
   - Render automatically detects **`render.yaml`**:
     - **Runtime:** `Node`
     - **Build Command:** `echo "No external build required"`
     - **Start Command:** `node server.js`
     - **Health Check Path:** `/api/health`
     - **Env Var:** `JWT_SECRET` is auto-generated securely!
4. Click **Apply / Create Web Service**.
5. After ~1 minute, you get a live HTTPS URL like `https://upadhisathi-ai.onrender.com`.

> **Tip:** Free Render instances spin down after idle time and reset ephemeral disk on restart. Demo data automatically re-seeds cleanly every time the server starts — no manual setup needed!

---

## Option 2: Railway.app (Full Stack + HTTPS)

1. Push this folder to GitHub.
2. Go to **https://railway.app** → **New Project** → **Deploy from GitHub Repo**.
3. Railway detects `Procfile` / `package.json` (`npm start`).
4. Add environment variable:
   - `JWT_SECRET` = any random 32+ character string
   - `NODE_ENV` = `production`
5. Generate a public domain in **Settings → Networking**.

---

## Option 3: Docker (Any VPS / Cloud Run / Azure / AWS)

```sh
cp .env.example .env
# Edit .env and set a strong random JWT_SECRET
docker compose up -d --build
```
Verify:
```sh
curl http://localhost:3000/api/health
```

---

## Option 4: Local Windows (One Command)

```powershell
.\start.ps1
```
Open **http://localhost:3000** in Google Chrome.

---

## Option 5: GitHub Pages / Netlify (Static UI Preview Only)

> **Warning:** Static hosts (GitHub Pages / Netlify / Vercel static) do **NOT** run `server.js`, so live HTTP `403` RBAC, `429` rate limit, and server-side audit logging will run in offline preview mode only. Use **Render / Railway / Docker** for the full Phase-2 evaluation!

---

## Tagging & Hackathon Submission Checklist

```sh
git add .
git commit -m "Complete UpadhiSathi AI Phase-2 (R1-R5 + NFR)"
git tag phase2-final
git push origin main --tags
```

Run before recording your 3-minute demo video:
```sh
npm test
npm run test:coverage
npm run eval:intents
npm run bench
```

### Demo Accounts (Live App)
| Role | Mobile | Password |
|---|---|---|
| Worker | `9876543210` | `Worker@123` |
| Mate / Supervisor | `9876543211` | `Mate@123` |
| Officer | `9876543212` | `Officer@123` |
| Admin | `9876543213` | `Admin@123` |
