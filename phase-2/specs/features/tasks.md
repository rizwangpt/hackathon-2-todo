# Tasks: Phase 2 — Fullstack Web Todo App

**Input**: Design documents from `phase-2/specs/`
**Prerequisites**: plan.md, spec.md, api/endpoints.md, database/schema.md

**Tests**: Not requested — skip TDD for now. Add tests in Polish phase.

**Organization**: Tasks are organized by user story with backend-first priority. Steps 1 & 2 (Backend Setup + Auth) have been expanded into granular, immediately executable coding tasks.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

## Path Conventions

- **Backend**: `phase-2/backend/`
- **Frontend**: `phase-2/frontend/`
- **Specs**: `phase-2/specs/`

---

## Phase 1: Backend Setup (FastAPI + SQLModel + Neon DB)

**Purpose**: Running FastAPI server connected to Neon PostgreSQL with SQLModel models

- [x] T001 Initialize UV project by running `uv init --app` inside `phase-2/backend/`, set project name to `todo-backend`, set `requires-python = ">=3.13"` in `phase-2/backend/pyproject.toml`
- [x] T002 Install backend dependencies by running `uv add fastapi uvicorn sqlmodel psycopg2-binary python-dotenv pyjwt bcrypt` inside `phase-2/backend/`
- [x] T003 Create `phase-2/backend/app/__init__.py` (empty package init)
- [x] T004 [P] Create `phase-2/backend/.env.example` with placeholder values: `DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require`, `JWT_SECRET=change-me`, `JWT_EXPIRY_HOURS=24`
- [x] T005 [P] Create `phase-2/backend/app/config.py`: load environment variables using `python-dotenv`. Call `load_dotenv()` at module level. Define module-level variables: `DATABASE_URL = os.getenv("DATABASE_URL")`, `JWT_SECRET = os.getenv("JWT_SECRET", "change-me")`, `JWT_EXPIRY_HOURS = int(os.getenv("JWT_EXPIRY_HOURS", "24"))`. Raise `ValueError` if `DATABASE_URL` is not set.
- [x] T006 Create `phase-2/backend/app/database.py`: import `DATABASE_URL` from `app.config`. Create `engine = create_engine(DATABASE_URL, echo=True)`. Define `def get_session()` generator that creates `Session(engine)`, yields it, and closes it — annotated with `-> Generator[Session, None, None]` for FastAPI `Depends()`.
- [x] T007 Create `phase-2/backend/app/models.py` with two SQLModel table models per `database/schema.md`:
  - `User(SQLModel, table=True)` with `__tablename__ = "users"`: `id: int | None = Field(default=None, primary_key=True)`, `name: str`, `email: str = Field(unique=True, index=True)`, `hashed_password: str`, `created_at: datetime = Field(default_factory=datetime.utcnow)`
  - `Task(SQLModel, table=True)` with `__tablename__ = "tasks"`: `id: int | None = Field(default=None, primary_key=True)`, `user_id: int = Field(foreign_key="users.id")`, `title: str`, `is_completed: bool = Field(default=False)`, `created_at: datetime = Field(default_factory=datetime.utcnow)`, `updated_at: datetime = Field(default_factory=datetime.utcnow)`
- [x] T008 Create `phase-2/backend/app/main.py`: import `SQLModel` and `engine` from database module. Define `async def lifespan(app)` context manager that calls `SQLModel.metadata.create_all(engine)` on startup. Create `app = FastAPI(lifespan=lifespan)`. Add `CORSMiddleware` with `allow_origins=["http://localhost:3000"]`, `allow_credentials=True`, `allow_methods=["*"]`, `allow_headers=["*"]`. Add a health check `GET /` that returns `{"status": "ok"}`.
- [x] T009 Create `phase-2/backend/app/routes/__init__.py` (empty package init)

**Checkpoint**: `cd phase-2/backend && uv run uvicorn app.main:app --reload` starts without errors, `GET /` returns `{"status": "ok"}`, tables created in Neon DB

---

## Phase 2: Foundational — Auth (JWT + bcrypt)

**Purpose**: Signup/signin/signout endpoints that issue and validate JWT tokens

**CRITICAL**: No task CRUD endpoints can work without auth. This phase MUST complete before Phase 3+.

- [x] T010 Create `phase-2/backend/app/auth.py` with four functions:
  - `hash_password(password: str) -> str`: use `bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())` and return the decoded string
  - `verify_password(password: str, hashed: str) -> bool`: use `bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))`
  - `create_token(user_id: int, email: str) -> str`: build payload `{"user_id": user_id, "email": email, "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRY_HOURS)}`, encode with `jwt.encode(payload, JWT_SECRET, algorithm="HS256")`
  - `decode_token(token: str) -> dict`: call `jwt.decode(token, JWT_SECRET, algorithms=["HS256"])`, return payload dict, let `jwt.ExpiredSignatureError` and `jwt.InvalidTokenError` propagate
- [x] T011 Create `phase-2/backend/app/deps.py` with `get_current_user` FastAPI dependency:
  - Parameter: `authorization: str = Header(...)` to read the `Authorization` header
  - Parse the header: strip `"Bearer "` prefix to extract token string. If header doesn't start with `"Bearer "`, raise `HTTPException(status_code=401, detail="Not authenticated")`
  - Call `decode_token(token)` — wrap in try/except for `jwt.ExpiredSignatureError` (raise 401 "Token expired") and `jwt.InvalidTokenError` (raise 401 "Invalid token")
  - Extract `user_id` from payload, query `session.get(User, user_id)`. If user not found, raise 401
  - Return the `User` object
  - Also accept `session: Session = Depends(get_session)` via FastAPI dependency injection
- [x] T012 [US1] Create `phase-2/backend/app/routes/auth_routes.py` with `router = APIRouter(prefix="/auth", tags=["auth"])`:
  - Define Pydantic request/response models in the same file:
    - `SignupRequest(BaseModel)`: `name: str`, `email: str`, `password: str`
    - `SigninRequest(BaseModel)`: `email: str`, `password: str`
    - `AuthResponse(BaseModel)`: `id: int`, `name: str`, `email: str`, `token: str`
  - `POST /signup`: validate password >= 8 chars (else 400), validate email non-empty (else 400), check if email exists in DB (else 409 "An account with this email already exists"), create `User` with `hash_password(password)`, add to session, commit, refresh, create JWT via `create_token`, return `AuthResponse` with status 201
  - `POST /signin`: query User by email (else 401 "Invalid email or password"), call `verify_password` (else 401), create JWT, return `AuthResponse` with status 200
  - `POST /signout`: depends on `get_current_user`, return `{"message": "Signed out successfully"}` with status 200
- [x] T013 [US1] Register auth router in `phase-2/backend/app/main.py`: import `router as auth_router` from `app.routes.auth_routes`, call `app.include_router(auth_router, prefix="/api/v1")`

**Checkpoint**: `POST /api/v1/auth/signup` with `{"name":"Test","email":"test@test.com","password":"password123"}` creates user and returns JWT. `POST /api/v1/auth/signin` returns JWT for valid credentials. Invalid credentials return 401. Duplicate email returns 409.

---

## Phase 3: User Story 2 — Add & View Tasks (Priority: P1)

**Goal**: Signed-in user can add tasks and view their personal task list

**Independent Test**: Sign up, add 3 tasks via `POST /tasks`, call `GET /tasks` and verify all 3 returned. Sign up as different user, call `GET /tasks` and verify empty list.

- [x] T014 [US2] Create `phase-2/backend/app/routes/task_routes.py` with `router = APIRouter(prefix="/tasks", tags=["tasks"])`:
  - Define Pydantic models in the same file:
    - `TaskCreateRequest(BaseModel)`: `title: str`
    - `TaskResponse(BaseModel)`: `id: int`, `title: str`, `is_completed: bool`, `created_at: datetime`, `updated_at: datetime` (use `model_config = ConfigDict(from_attributes=True)`)
  - `GET /`: depends on `get_current_user` and `get_session`. Query `select(Task).where(Task.user_id == current_user.id)`, return `list[TaskResponse]`
  - `POST /`: depends on `get_current_user` and `get_session`. Validate `title.strip()` is non-empty (else 400 "Task title cannot be empty"). Create `Task(title=title.strip(), user_id=current_user.id)`, add, commit, refresh, return `TaskResponse` with status 201
- [x] T015 [US2] Register task router in `phase-2/backend/app/main.py`: import `router as task_router` from `app.routes.task_routes`, call `app.include_router(task_router, prefix="/api/v1")`

**Checkpoint**: Authenticated user can `POST /api/v1/tasks` and `GET /api/v1/tasks`; different user sees empty list; unauthenticated request returns 401

---

## Phase 4: User Story 3 & 4 — Update, Delete, Mark Complete (Priority: P2)

**Goal**: Full CRUD — edit title, delete task, mark complete

**Independent Test**: Create a task, update its title via PUT, verify changed. Delete it via DELETE, verify gone. Create another, mark complete via PATCH, verify `is_completed=true`.

- [x] T016 [US3] Add `PUT /tasks/{task_id}` endpoint in `phase-2/backend/app/routes/task_routes.py`:
  - Define `TaskUpdateRequest(BaseModel)`: `title: str`
  - Depends on `get_current_user` and `get_session`
  - Validate `title.strip()` non-empty (else 400)
  - Query `select(Task).where(Task.id == task_id, Task.user_id == current_user.id)` — if not found, raise 404 "Task not found"
  - Update `task.title = title.strip()`, `task.updated_at = datetime.utcnow()`, commit, refresh
  - Return `TaskResponse`
- [x] T017 [US3] Add `DELETE /tasks/{task_id}` endpoint in `phase-2/backend/app/routes/task_routes.py`:
  - Depends on `get_current_user` and `get_session`
  - Query task by id AND user_id — if not found, raise 404 "Task not found"
  - Delete task, commit
  - Return `{"message": "Task deleted successfully"}`
- [x] T018 [US4] Add `PATCH /tasks/{task_id}/complete` endpoint in `phase-2/backend/app/routes/task_routes.py`:
  - Depends on `get_current_user` and `get_session`
  - Query task by id AND user_id — if not found, raise 404 "Task not found"
  - Set `task.is_completed = True`, `task.updated_at = datetime.utcnow()`, commit, refresh
  - Return `TaskResponse`

**Checkpoint**: Full backend CRUD works — create, read, update, delete, mark complete all via curl with JWT header

---

## Phase 5: Frontend Setup (Next.js 16)

**Purpose**: Next.js project initialized with App Router, API wrapper, auth helpers

- [x] T019 Initialize Next.js 16 project by running `pnpm create next-app frontend --typescript --app --src-dir --no-tailwind` inside `phase-2/` (or configure as needed)
- [x] T020 [P] Create `phase-2/frontend/src/lib/api.ts`: fetch wrapper function that reads token from localStorage, attaches `Authorization: Bearer` header, sets `Content-Type: application/json`, base URL from env `NEXT_PUBLIC_API_URL`
- [x] T021 [P] Create `phase-2/frontend/src/lib/auth.ts`: `getToken()`, `setToken(token)`, `removeToken()` using localStorage, `isAuthenticated()` returns boolean
- [x] T022 [P] Create `phase-2/frontend/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`
- [x] T023 Configure `phase-2/frontend/next.config.ts` with rewrites to proxy `/api/v1/*` to `http://localhost:8000/api/v1/*` for dev

**Checkpoint**: `cd phase-2/frontend && pnpm dev` starts, landing page loads

---

## Phase 6: User Story 1 — Auth UI (Sign Up + Sign In)

**Goal**: Working signup/signin forms, route protection, signout

- [x] T024 [US1] Build `phase-2/frontend/src/app/signup/page.tsx`: form with name, email, password fields, calls `POST /auth/signup` via api.ts, stores token via auth.ts, redirects to `/dashboard` on success, shows errors inline
- [x] T025 [US1] Build `phase-2/frontend/src/app/signin/page.tsx`: form with email, password fields, calls `POST /auth/signin`, stores token, redirects to `/dashboard`, shows "Invalid email or password" on 401
- [x] T026 [US1] Build `phase-2/frontend/src/app/page.tsx` (landing page): app name, "Sign In" and "Sign Up" buttons/links, redirect to `/dashboard` if already authenticated
- [x] T027 [US5] Add route protection to `/dashboard`: check `isAuthenticated()` on load, redirect to `/signin` if not authenticated

**Checkpoint**: User can sign up → land on dashboard → sign out → sign in → land on dashboard

---

## Phase 7: User Story 2 — Dashboard UI (Task CRUD)

**Goal**: Fully functional task dashboard

- [x] T028 [US2] Build `phase-2/frontend/src/app/dashboard/page.tsx`: fetch tasks on load via `GET /tasks`, display in a list/table with title + status + action buttons, show "No tasks yet" when empty, add "Sign Out" button in header
- [x] T029 [US2] Add "Add Task" form to dashboard: text input + submit button, calls `POST /tasks`, appends new task to list on success, shows error if title empty
- [x] T030 [US3] Add edit functionality to dashboard: click edit → inline input or prompt → calls `PUT /tasks/{id}` → updates list
- [x] T031 [US3] Add delete functionality to dashboard: click delete → calls `DELETE /tasks/{id}` → removes from list
- [x] T032 [US4] Add mark complete functionality to dashboard: click complete button → calls `PATCH /tasks/{id}/complete` → updates status display

**Checkpoint**: Full CRUD works in browser — add, view, edit, delete, mark complete. Data persists on refresh.

---

## Phase 8: Polish

**Purpose**: Error handling, edge cases, cleanup

- [x] T033 [P] Add backend error handling: ensure all endpoints return proper HTTP status codes per `api/endpoints.md`, no stack traces in production
- [x] T034 [P] Add frontend error states: loading spinners, error toasts/messages, disable buttons during API calls
- [x] T035 Verify user isolation: sign in as User A, add tasks; sign in as User B, verify zero tasks visible, verify cannot access User A's tasks via API

---

## Dependencies & Execution Order

```
Phase 1: Backend Setup (T001-T009) ─────┐
                                         ▼
Phase 2: Auth (T010-T013) ──────────────┐
                                         ├─► Phase 3: Add & View API (T014-T015)
                                         │              │
                                         │              ▼
                                         │   Phase 4: Update/Delete/Complete API (T016-T018)
                                         │
Phase 5: Frontend Setup (T019-T023) ─────┤ (can run parallel to Phases 2-4)
                                         │
                                         ▼
Phase 6: Auth UI (T024-T027) ───────────┐
                                         ▼
Phase 7: Dashboard UI (T028-T032) ──────┐
                                         ▼
Phase 8: Polish (T033-T035)
```

### Within Phase 1 (Sequential Flow)

```
T001 (uv init) → T002 (uv add) → T003 (app/__init__)
                                       │
                              ┌────────┴────────┐
                              ▼                  ▼
                    T004 (.env.example)   T005 (config.py)    ← parallel
                              │                  │
                              └────────┬─────────┘
                                       ▼
                                 T006 (database.py)
                                       ▼
                                 T007 (models.py)
                                       ▼
                                 T008 (main.py)
                                       ▼
                                 T009 (routes/__init__)
```

### Within Phase 2 (Sequential Flow)

```
T010 (auth.py) → T011 (deps.py) → T012 (auth_routes.py) → T013 (register router)
```

### Parallel Opportunities

- T004, T005 can run in parallel (different files, no cross-dependency)
- T020, T021, T022 can run in parallel (different files)
- T033, T034 can run in parallel (backend vs frontend)
- Frontend setup (Phase 5) can happen while backend Phases 2-4 are built

---

## Implementation Strategy

### MVP (Backend Only)

1. Phase 1: Backend Setup (T001-T009)
2. Phase 2: Auth (T010-T013)
3. Phase 3: Task CRUD API (T014-T015)
4. **VALIDATE**: Full API works via curl

### Full Delivery

5. Phase 4: Update/Delete/Complete (T016-T018)
6. Phase 5: Frontend Setup (T019-T023)
7. Phase 6: Auth UI (T024-T027)
8. Phase 7: Dashboard UI (T028-T032)
9. Phase 8: Polish (T033-T035)

---

## Summary

| Metric | Value |
|--------|-------|
| Total tasks | 35 |
| Phase 1 (Backend Setup) | 9 tasks (T001-T009) |
| Phase 2 (Auth) | 4 tasks (T010-T013) |
| Phase 3 (Add & View) | 2 tasks (T014-T015) |
| Phase 4 (Update/Delete/Complete) | 3 tasks (T016-T018) |
| Phase 5 (Frontend Setup) | 5 tasks (T019-T023) |
| Phase 6 (Auth UI) | 4 tasks (T024-T027) |
| Phase 7 (Dashboard UI) | 5 tasks (T028-T032) |
| Phase 8 (Polish) | 3 tasks (T033-T035) |
| Parallel opportunities | 4 groups |
| MVP scope | T001-T015 (15 tasks) |
