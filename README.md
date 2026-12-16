# AI Songwriting Studio

Mini AI-powered full-stack app (Next.js + NestJS) with two generative features:

1. **Lyric Generator** — topic, genre, mood, language → AI-generated lyrics (**5 credits**)
2. **Music Prompt Generator** — idea, genre, mood, instruments, vocal style, tempo/energy → detailed AI music prompt (**2 credits**)

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Backend | NestJS 11, TypeScript, Sequelize + sequelize-typescript |
| Database | PostgreSQL (single `DATABASE_URL`) |
| AI | Google Gemini via `@google/generative-ai` (server-side only, default model `gemini-3.8-flash`, override with `GEMINI_MODEL`) |
| Auth | JWT (HttpOnly cookie) + bcrypt, CSRF double-submit token for mutating requests |
| Deployment | Render blueprint (`render.yaml`) for frontend + backend + Postgres (also works with Vercel/other hosts) |

## What’s Implemented (Assessment Requirements)

- [x] Lyric Generator (topic, genre, mood, language)
- [x] Music Prompt Generator (idea, genre, mood, instruments, vocal style, tempo/energy)
- [x] Real AI generation (Gemini API, no hardcoded sample responses)
- [x] Credits: new users start with **10** credits
- [x] Lyrics cost **5**, prompt cost **2**
- [x] Credits deducted only after successful generation; failed AI requests refund credits (no net loss)
- [x] Insufficient credits blocked
- [x] Current credit balance visible in UI
- [x] Signup/login/logout
- [x] Generated lyrics/prompts stored in database
- [x] History of previous generations (paginated, filterable)
- [x] AI API key kept on server only (`backend/.env` / server env)
- [x] Loading states and API error handling
- [x] Clean, mobile-friendly UI

## AI Model / API (Free Setup)

- **Provider:** Google Gemini API (free tier)
- **SDK:** `@google/generative-ai`
- **Default model:** `gemini-3.8-flash` (configurable via `GEMINI_MODEL`)
- **Why:** free tier, no credit card required for basic usage, one API key supports both text generation tasks, simple server-side integration
- **Key location:** backend env var `GEMINI_API_KEY` only (never used in frontend)
- **Setup:**
  1. Create a free API key at https://aistudio.google.com
  2. Set `GEMINI_API_KEY=...` in `backend/.env` (or Render env)

## Project Structure

```text
backend/                 NestJS API
  src/
    auth/                signup/login/logout, JWT cookie auth
    users/               balance endpoint
    generations/         lyrics/prompt generation + history/detail endpoints
    ai/                  Gemini integration
    common/              middleware, filters, interceptors, constants
  Dockerfile
frontend/                Next.js app (App Router)
  app/                   routes (/ , /history/[id], error/404 pages)
  components/            auth + studio + generators + history UI
  lib/                  API client/types/constants
  Dockerfile
migrations/              Sequelize migrations (root)
seeders/                 Sequelize seeders (root)
render.yaml              Render blueprint (FE + BE + Postgres)
docker-compose.yml       Local Postgres + backend + frontend
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | No | Create account (starts with 10 credits) |
| POST | `/auth/login` | No | Login (sets auth cookies) |
| POST | `/auth/logout` | Yes | Logout (clears cookies) |
| GET | `/health` | No | Health check |
| GET | `/users/balance` | Yes | Current credit balance |
| POST | `/generations/lyrics` | Yes | Generate lyrics (-5 credits) |
| POST | `/generations/prompt` | Yes | Generate music prompt (-2 credits) |
| GET | `/generations/history` | Yes | History (`page`, `limit`, `type=lyrics|prompt`) |
| GET | `/generations/:id` | Yes | Single generation detail (owner only) |

## Demo Account / Test Credentials

- **Email:** `demo@songstudio.test`
- **Password:** `DemoPass123!`

You can also click **“Use demo account”** on the sign-in screen.

Notes:
- The demo user is seeded by `seeders/20261215000000-demo-user.js`.
- New signups start with **10 credits** (per assessment spec).
- The frontend demo button will try login first and auto-create the demo account if needed.

## Local Setup

### 1) Prerequisites
- Node.js 20+
- npm
- PostgreSQL (local or Docker/Neon)

### 2) Install
```bash
npm install
```

### 3) Configure env

Backend (`backend/.env`):
```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/songwriting_studio
JWT_SECRET=replace_with_a_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
PORT=3001
CORS_ORIGIN=http://localhost:3000
# Optional
# GEMINI_MODEL=gemini-3.8-flash
```

Frontend (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4) Run migrations (and optional seed)
```bash
cd backend
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

### 5) Start apps
From repo root:
```bash
npm run dev:backend   # http://localhost:3001
npm run dev:frontend  # http://localhost:3000
```

Or run both:
```bash
npm run dev
```

## Docker (local)

```bash
GEMINI_API_KEY=your_key JWT_SECRET=your_secret npm run docker:up
```

This starts Postgres + backend + frontend using `docker-compose.yml`.

## Render Deployment (both FE + BE)

This repo includes `render.yaml` (Blueprint) for:
- Postgres database
- Backend web service (`backend/`)
- Frontend web service (`frontend/`)

### Steps
1. Push repo to GitHub.
2. In Render, create a **Blueprint** instance from this repo.
3. Set env vars:
   - Backend: `GEMINI_API_KEY`, `CORS_ORIGIN` (frontend URL), optional `GEMINI_MODEL`
   - Frontend: `NEXT_PUBLIC_API_URL` (backend URL)
4. Deploy. If URLs change, update `CORS_ORIGIN` / `NEXT_PUBLIC_API_URL` and redeploy.

Notes:
- Backend runs migrations on start (`npx sequelize-cli db:migrate && npm run start:prod`).
- For cross-domain Render deployments, backend cookies use `SameSite=None; Secure` in production (CSRF protection still enforced).

## Part 2 Answers

See [PART2_ANSWERS.md](./PART2_ANSWERS.md).

## AI Usage Note

See [AI_USAGE_NOTE.md](./AI_USAGE_NOTE.md).

## 3 Things I Would Improve With 2 More Hours

1. Add true atomic credit reservation with a DB transaction + `SELECT ... FOR UPDATE` (and explicit refund transaction) to fully harden concurrent requests.
2. Add generation delete/regenerate/copy-download actions and richer history UX (search, date filters).
3. Add automated tests (backend unit/e2e for auth/credits/generation flows) and CI checks.
