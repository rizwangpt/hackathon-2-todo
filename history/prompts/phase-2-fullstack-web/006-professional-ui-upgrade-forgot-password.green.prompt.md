---
id: 006
title: Professional UI Upgrade + Forgot Password
stage: green
date: 2026-02-09
surface: agent
model: claude-opus-4-6
feature: phase-2-fullstack-web
branch: main
user: USER
command: implement plan
labels: ["ui", "tailwind", "forgot-password", "priority", "due-date", "dashboard"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - phase-2/backend/app/models.py
  - phase-2/backend/app/auth.py
  - phase-2/backend/app/main.py
  - phase-2/backend/app/routes/task_routes.py
  - phase-2/backend/app/routes/auth_routes.py
  - phase-2/frontend/postcss.config.mjs
  - phase-2/frontend/src/app/globals.css
  - phase-2/frontend/src/app/layout.tsx
  - phase-2/frontend/src/app/page.tsx
  - phase-2/frontend/src/app/signin/page.tsx
  - phase-2/frontend/src/app/signup/page.tsx
  - phase-2/frontend/src/app/forgot-password/page.tsx
  - phase-2/frontend/src/app/reset-password/page.tsx
  - phase-2/frontend/src/app/dashboard/page.tsx
tests:
  - TypeScript compilation (pnpm exec tsc --noEmit) — PASS, zero errors
---

## Prompt

Implement the following plan:

# Plan: Professional UI Upgrade + Forgot Password

## Context

The Phase 2 fullstack todo app (FastAPI + Next.js 16) is functional but uses inline styles with no design system. The user wants:
1. A professional purple-themed UI with sidebar dashboard, task cards, priority levels, and due dates
2. A forgot/reset password flow (mock email, no real email server)

[Full plan with 6 steps: backend model+migration, task routes, forgot password, Tailwind setup, page redesign, dashboard rewrite]

## Response snapshot

Implemented all 6 steps of the plan:

**Backend (5 files modified):**
- Added `Priority` enum (high/medium/low) and `priority` + `due_date` fields to Task model
- Added idempotent `ALTER TABLE` migration in lifespan (runs after create_all, wrapped in try/except)
- Updated task routes: `TaskCreateRequest`, `TaskUpdateRequest`, `TaskResponse` now include priority and due_date
- Added `create_reset_token()` to auth.py (15-min JWT with `purpose: "password_reset"`)
- Added `POST /auth/forgot-password` (mock email logged to console) and `POST /auth/reset-password` (validates token purpose, updates password)

**Frontend (9 files modified/created):**
- Installed Tailwind CSS v4 (`@tailwindcss/postcss`), created `postcss.config.mjs`
- Replaced `globals.css` with Tailwind import + purple theme via `@theme` block
- Updated layout metadata to "TaskFlow", added `antialiased` class
- Rewrote landing page: purple gradient hero with glassmorphism card
- Rewrote signin/signup: white card forms on purple gradient, "Forgot Password?" link
- Created forgot-password page: email input form, success state with console instructions
- Created reset-password page: new password + confirm form, reads token from URL params, Suspense boundary
- Rewrote dashboard: dark purple sidebar (All/Pending/Completed filters with counts + sign out), header, add task form (title + priority dropdown + date picker), task cards (colored left border by priority, priority badges, due date with overdue detection, edit/complete/delete actions)

## Outcome

- ✅ Impact: Full UI redesign from inline styles to Tailwind CSS v4, added priority/due-date task features, added forgot/reset password flow
- 🧪 Tests: TypeScript compilation passes with zero errors
- 📁 Files: 14 files modified/created (5 backend, 9 frontend)
- 🔁 Next prompts: Verify end-to-end flow manually, consider adding mobile responsiveness, consider adding real email integration
- 🧠 Reflection: Clean implementation following the plan. Migration wrapped in try/except to handle both fresh DB and existing DB scenarios. Reset password page uses Suspense for useSearchParams.

## Evaluation notes (flywheel)

- Failure modes observed: Bash path issues on Windows (cd with drive letters doesn't work in bash shell), solved by using cmd /c wrapper
- Graders run and results (PASS/FAIL): TypeScript check PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Add mobile responsive sidebar (hamburger menu)
