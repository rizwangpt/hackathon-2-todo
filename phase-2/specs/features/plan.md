# Implementation Plan: Phase 2 — Fullstack Web Todo App

**Feature**: phase-2-fullstack-web
**Date**: 2026-02-09
**Spec**: [spec.md](./spec.md)

## Summary

Transform the Phase 1 in-memory CLI todo app into a multi-user fullstack web application. Backend: FastAPI + SQLModel + Neon PostgreSQL. Frontend: Next.js 16. Auth: Better Auth with JWT. User-isolated task CRUD via REST API.

## Technical Context

**Backend**: Python 3.13+, FastAPI, SQLModel (ORM), Pydantic v2
**Frontend**: Next.js 16 (App Router), React 19, TypeScript
**Database**: Neon Serverless PostgreSQL
**Auth**: Better Auth with JWT tokens
**Package Managers**: UV (backend), pnpm (frontend)
**Testing**: pytest (backend), Vitest (frontend)
**Deployment**: Single-instance (Phase 2 scope)

## Project Structure

```
phase-2/
├── backend/
│   ├── pyproject.toml
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Settings (DB URL, JWT secret, etc.)
│   │   ├── database.py          # SQLModel engine + session
│   │   ├── models.py            # User + Task SQLModel models
│   │   ├── auth.py              # Better Auth / JWT logic
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth_routes.py   # POST /auth/signup, signin, signout
│   │   │   └── task_routes.py   # GET/POST/PUT/DELETE/PATCH /tasks
│   │   └── deps.py              # Dependency injection (get_current_user, get_session)
│   └── tests/
│       └── test_api.py
├── frontend/
│   ├── package.json
│   ├── next.config.ts
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx       # Root layout
│   │   │   ├── page.tsx         # Landing page (/)
│   │   │   ├── signin/page.tsx  # Sign in page
│   │   │   ├── signup/page.tsx  # Sign up page
│   │   │   └── dashboard/
│   │   │       └── page.tsx     # Task dashboard (protected)
│   │   └── lib/
│   │       ├── api.ts           # Fetch wrapper for backend API
│   │       └── auth.ts          # Token storage + auth helpers
├── specs/                        # Already exists
└── .spec-kit/config.yaml         # Already exists
```

## Implementation Phases (Priority Order)

### Step 1: Backend Setup (FastAPI + SQLModel + Neon DB)

**Goal**: Running FastAPI server connected to Neon PostgreSQL with SQLModel models.

1. Initialize UV project in `phase-2/backend/` with `uv init --app`
2. Install dependencies: `fastapi`, `uvicorn`, `sqlmodel`, `psycopg2-binary`, `python-dotenv`
3. Create `app/config.py` — load `DATABASE_URL` and `JWT_SECRET` from `.env`
4. Create `app/database.py` — SQLModel engine from Neon connection string, session factory
5. Create `app/models.py` — `User` and `Task` SQLModel tables per `database/schema.md`
6. Create `app/main.py` — FastAPI app with lifespan that creates tables on startup
7. Test: `uv run uvicorn app.main:app --reload` starts without errors

### Step 2: Auth (Better Auth + JWT)

**Goal**: Signup/signin/signout endpoints that issue and validate JWT tokens.

1. Install: `pyjwt`, `bcrypt`
2. Create `app/auth.py` — password hashing (bcrypt), JWT encode/decode with expiry
3. Create `app/deps.py` — `get_current_user` dependency that extracts user from `Authorization: Bearer` header
4. Create `app/routes/auth_routes.py` — `POST /auth/signup`, `POST /auth/signin`, `POST /auth/signout` per `api/endpoints.md`
5. Register auth router in `app/main.py`
6. Test: signup → get token → use token on protected endpoint

### Step 3: Task API

**Goal**: Full CRUD REST API for tasks, scoped to authenticated user.

1. Create `app/routes/task_routes.py` — all 6 endpoints per `api/endpoints.md`:
   - `GET /tasks` — list user's tasks
   - `POST /tasks` — create task (validate non-empty title)
   - `GET /tasks/{id}` — get single task (verify ownership)
   - `PUT /tasks/{id}` — update title (verify ownership)
   - `DELETE /tasks/{id}` — delete task (verify ownership)
   - `PATCH /tasks/{id}/complete` — mark complete (verify ownership)
2. All endpoints use `get_current_user` dependency for auth + user isolation
3. Register task router in `app/main.py`
4. Test: full CRUD cycle via curl or httpie

### Step 4: Frontend Setup (Next.js 16)

**Goal**: Next.js 16 project with App Router, pages stubbed out.

1. Initialize: `pnpm create next-app frontend` with TypeScript + App Router
2. Create `src/lib/api.ts` — fetch wrapper that attaches Bearer token from localStorage
3. Create `src/lib/auth.ts` — `getToken()`, `setToken()`, `removeToken()`, `isAuthenticated()`
4. Stub pages: landing `/`, `/signin`, `/signup`, `/dashboard`
5. Configure `next.config.ts` with API proxy to backend (`rewrites` to `localhost:8000`)

### Step 5: Auth UI (Sign Up + Sign In pages)

**Goal**: Working signup and signin forms that store JWT and redirect to dashboard.

1. Build `/signup/page.tsx` — form with name/email/password, calls `POST /auth/signup`, stores token, redirects to `/dashboard`
2. Build `/signin/page.tsx` — form with email/password, calls `POST /auth/signin`, stores token, redirects to `/dashboard`
3. Add sign-out button in dashboard layout — calls `POST /auth/signout`, removes token, redirects to `/`
4. Add route protection — `/dashboard` redirects to `/signin` if no token

### Step 6: Dashboard UI (Task CRUD)

**Goal**: Fully functional task dashboard with add, view, edit, delete, mark complete.

1. Build `/dashboard/page.tsx`:
   - Fetch and display tasks on load (`GET /tasks`)
   - "Add Task" input + button (`POST /tasks`)
   - Task list with title, status, action buttons
   - Edit button → inline edit or modal (`PUT /tasks/{id}`)
   - Delete button with confirmation (`DELETE /tasks/{id}`)
   - Complete button (`PATCH /tasks/{id}/complete`)
2. Handle loading states, error states, empty state ("No tasks yet")
3. Optimistic UI updates for better UX

## Environment Variables

### Backend (`phase-2/backend/.env`)

```
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
JWT_SECRET=your-secret-key-here
JWT_EXPIRY_HOURS=24
```

### Frontend (`phase-2/frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Key Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| ORM | SQLModel | Combines SQLAlchemy + Pydantic, native FastAPI integration |
| Auth | JWT via Better Auth | Stateless, works across frontend/backend, user requested |
| Frontend framework | Next.js 16 App Router | User specified, SSR + modern React patterns |
| Password hashing | bcrypt | Industry standard, resistant to brute force |
| DB hosting | Neon Serverless PostgreSQL | User specified, serverless scaling, generous free tier |
| User isolation | Query-level filtering by user_id | Simple, reliable, no complex RLS needed for Phase 2 |
