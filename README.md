# 🚀 VENTRIX AI
### Startup Idea Validation & Decision-Support Platform

**Decode Your Next Venture.**

🌐 **Live Demo:** [https://ventrix-ai.vercel.app](https://ventrix-ai.vercel.app)

---

## 📌 Project Overview

**VENTRIX AI** is a full-stack startup idea validation and business decision-support platform designed to help entrepreneurs, students, and aspiring founders evaluate startup concepts before committing significant time and capital.

The platform combines authentication, startup submission, structured validation reports, financial forecasting, Monte Carlo risk simulation, a dialectic AI Debate Arena prototype, and an interactive Pitch Deck Studio with real `python-pptx` / PDF export.

---

## 🖼️ Screenshots

| Master Intelligence Dashboard | New Startup Validation |
|---|---|
| ![Master Intelligence Dashboard](screenshots/01_master_intelligence_dashboard.png) | ![New Startup Validation](screenshots/02_new_startup_validation.png) |

| Live AI Agent Command Center | Startup Intelligence Report |
|---|---|
| ![Live AI Agent Command Center](screenshots/03_live_ai_agent_command_center.png) | ![Startup Intelligence Report](screenshots/04_startup_intelligence_report_overview.png) |

| Financial Decision Lab | Monte Carlo Risk Simulation |
|---|---|
| ![Financial Decision Lab](screenshots/05_financial_decision_lab_forecast.png) | ![Monte Carlo Risk Simulation](screenshots/06_financial_risk_simulation.png) |

| AI Debate Arena | Pitch Deck Studio |
|---|---|
| ![AI Debate Arena](screenshots/07_ai_debate_arena.png) | ![Pitch Deck Studio](screenshots/08_pitch_deck_studio.png) |

---

## ✨ Main Features

- **Authentication & Route Protection**: JWT + bcrypt registration/login, protected application routes (redirecting unauthenticated users to `/login`), logout, session verification, and production auth-bypass lockout.
- **Startup Intelligence Dashboard**: Viability scores, confidence indicators, financial trajectory previews, telemetry strip, animated crystal cube centerpiece, and Light/Dark theme toggle.
- **AI Workspace & Live Command Center**: Startup idea submission form connected to the backend API and a 9-agent orchestration progress view.
- **Startup Intelligence Report**: Multi-tab report covering Overview, Market (TAM/SAM/SOM), Competitors, SWOT & Risk, and Evidence Audit.
- **Financial Decision Lab**: Interactive 12-month revenue, cost, profit, and break-even modeling with Conservative, Baseline, and Aggressive presets.
- **Monte Carlo Risk Simulation**: Deterministic/reproducible NumPy simulation engine generating profitability probability, downside exposure (P10), and histogram distribution data.
- **AI Debate Arena**: Structured Optimist (Bull) vs. Skeptic (Bear) argument rounds and verdict display.
- **Pitch Deck Studio**: 10-slide interactive editor with theme controls and real server-side PPTX/PDF export generation.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, Framer Motion |
| **Frontend Hosting** | Vercel (with SPA rewrites via `vercel.json`) |
| **Backend** | Python, FastAPI, Pydantic, SQLAlchemy 2.x, Alembic, NumPy, `python-pptx`, ReportLab |
| **Backend Hosting** | Render (`render.yaml`) |
| **Database** | Neon PostgreSQL (production) / SQLite (local development) |
| **Authentication** | JWT (`PyJWT`) & `bcrypt` password hashing |

---

## 🏗️ Architecture Overview

```text
React + TypeScript (Vercel)
        │  HTTPS + JWT Bearer Token (VITE_API_URL)
        ▼
FastAPI Backend (Render)
        │  SQLAlchemy 2.x ORM + Alembic
        ▼
Neon PostgreSQL (Production) / SQLite (Local Dev)
```

---

## 💻 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/vandanasingh11/VENTRIX-AI.git
cd VENTRIX-AI
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Run database migrations (optional for local SQLite dev if using `seed_demo.py`):
```bash
alembic upgrade head
python scripts/seed_demo.py
```

Start the FastAPI server:
```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 3. Frontend Setup (React + Vite)
Open a second terminal at the repository root:
```bash
npm install
npm run dev -- --host 127.0.0.1 --port 3000
```
Open `http://127.0.0.1:3000/login`. In local dev, Vite proxies `/api` requests to `http://127.0.0.1:8000`.

---

## 🔐 Environment Variables (Placeholders Only)

### Backend (`backend/.env` locally, or **Render Dashboard** in production)
| Variable | Description | Example / Placeholder |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL URL (prod) or SQLite URL (local) | `postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require` |
| `SECRET_KEY` | Strong 256-bit JWT signing key | `replace-with-your-256-bit-secret-key` |
| `ENVIRONMENT` | Runtime environment (`development` or `production`) | `production` |
| `AUTH_DEV_MODE` | Dev auth bypass (**must be `false` in production**) | `false` |
| `DEBUG` | Debug flag | `false` |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated or JSON array) | `https://ventrix-ai.vercel.app` |

### Frontend (**Vercel Dashboard** / `.env.local`)
| Variable | Description | Example / Placeholder |
|---|---|---|
| `VITE_API_URL` | Deployed FastAPI backend base URL (no trailing slash) | `https://your-ventrix-backend.onrender.com` |

> **Security Note:** Never commit `.env` files, database credentials, API keys, or `SECRET_KEY` values to GitHub or expose backend secrets in `VITE_*` frontend variables.

---

## ☁️ Deployment Instructions

### 1. Database — Neon PostgreSQL
1. Create a Neon PostgreSQL project and copy its pooled connection string (`?sslmode=require`).
2. Store it **privately** as `DATABASE_URL` in Render.

### 2. Backend — Render
1. Connect the GitHub repository to Render (or use the included [`render.yaml`](render.yaml) blueprint).
2. Root directory: `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Health check path: `/api/v1/health`
6. Set `ENVIRONMENT=production`, `AUTH_DEV_MODE=false`, `DEBUG=false`, `DATABASE_URL`, `SECRET_KEY`, and `CORS_ORIGINS=https://ventrix-ai.vercel.app`.
7. Run migrations against Neon PostgreSQL from Render shell or CI: `alembic upgrade head`.

> *Note:* Render free-tier web services sleep after inactivity. The first request after sleep may take 30–50 seconds; the frontend displays a wake-up notice during slow logins.

### 3. Frontend — Vercel
1. Import the repository on Vercel (framework preset: **Vite**).
2. Build command: `npm run build` | Output directory: `dist`.
3. Set `VITE_API_URL` to your Render backend URL.
4. [`vercel.json`](vercel.json) handles SPA routing rewrites for `/login`, `/dashboard`, and all other routes.

---

## 🧪 Running Tests
```bash
# Frontend TypeScript check + production build
npm run build

# Backend tests
python -m pytest backend/tests -v
```

---

## ⚠️ Disclaimer — Academic Full-Stack Prototype

**VENTRIX AI** is an **academic full-stack prototype** built for demonstration and evaluation.

- Real working components include JWT/bcrypt authentication, database persistence, deterministic financial modeling, NumPy Monte Carlo risk simulations, and `python-pptx`/PDF export generation.
- Certain AI-facing features (such as automated multi-agent research feeds, live telemetry logs, and debate arguments) currently use demonstration data or structured prototype workflows rather than live external LLM APIs.
- Do not rely on demonstration outputs as financial or investment advice.
