# Feature Specification: Phase 2 — Fullstack Web Todo App

**Feature**: phase-2-fullstack-web
**Created**: 2026-02-08
**Status**: Draft
**Input**: Transform the Todo app into a modern multi-user web app with authentication, persistent storage, and a web frontend.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Sign Up & Sign In (Priority: P1)

A new user visits the Todo web app and creates an account by providing their name, email, and password. After signing up, they are automatically signed in and redirected to their personal task dashboard. Returning users can sign in with email and password.

**Why this priority**: Without authentication, there is no multi-user support. Every other feature depends on knowing who the user is.

**Independent Test**: Visit the app, click "Sign Up", fill in name/email/password, submit. Verify redirect to dashboard. Log out, sign in with same credentials. Verify access to dashboard.

**Acceptance Scenarios**:

1. **Given** a visitor is on the landing page, **When** they click "Sign Up" and enter valid name, email, and password, **Then** an account is created, they are signed in, and redirected to their task dashboard.
2. **Given** a user has an existing account, **When** they enter correct email and password on the sign-in page, **Then** they are authenticated and see their personal task list.
3. **Given** a visitor tries to sign up with an already-registered email, **Then** the system displays an error: "An account with this email already exists."
4. **Given** a user enters an incorrect password, **Then** the system displays "Invalid email or password" without revealing which field is wrong.
5. **Given** a user is signed in, **When** they click "Sign Out", **Then** their session ends and they are redirected to the landing page.

---

### User Story 2 — Add & View Tasks (Priority: P1)

A signed-in user can add new tasks and view their personal task list. Each user only sees their own tasks. Tasks are persisted in the database and survive page refreshes and re-logins.

**Why this priority**: Core value proposition — users need to create and view tasks. This is the minimum viable feature after auth.

**Independent Test**: Sign in, add 3 tasks, refresh the page. Verify all 3 tasks appear. Sign out, sign in as a different user. Verify the second user sees zero tasks.

**Acceptance Scenarios**:

1. **Given** a signed-in user with no tasks, **When** they enter a title and click "Add Task", **Then** the task appears in their list with status "Pending".
2. **Given** a signed-in user with tasks, **When** they view the dashboard, **Then** all their tasks are displayed with ID, title, and status.
3. **Given** two different users each have tasks, **When** User A views their dashboard, **Then** they see only their own tasks and none of User B's.
4. **Given** a user adds a task and refreshes the page, **Then** the task persists and is still visible.
5. **Given** a user tries to add a task with an empty title, **Then** the system shows an error and does not create the task.

---

### User Story 3 — Update & Delete Tasks (Priority: P2)

A signed-in user can edit a task's title or delete a task entirely. Changes are persisted immediately.

**Why this priority**: Edit and delete complete the CRUD operations but are less critical than create and read for MVP.

**Independent Test**: Add a task, edit its title, verify the new title persists. Delete a task, verify it no longer appears.

**Acceptance Scenarios**:

1. **Given** a user has a task titled "Buy groceries", **When** they edit it to "Buy groceries and cook dinner", **Then** the updated title is saved and displayed.
2. **Given** a user has a task, **When** they click "Delete" on it, **Then** the task is removed from their list permanently.
3. **Given** a user tries to edit a task with an empty title, **Then** the system shows an error and keeps the original title.

---

### User Story 4 — Mark Tasks Complete (Priority: P2)

A signed-in user can mark a task as completed. Completed tasks are visually distinct from pending tasks.

**Why this priority**: Marking tasks done is the core workflow of a todo app, but depends on tasks existing first (US2).

**Independent Test**: Add a task, mark it complete, verify it shows as "Completed" with visual distinction.

**Acceptance Scenarios**:

1. **Given** a user has a pending task, **When** they click "Mark Complete", **Then** the task status changes to "Completed" and it is visually distinguished.
2. **Given** a user has a completed task, **Then** it remains in the list with "Completed" status (no auto-hide).

---

### User Story 5 — Protected Routes & Session Persistence (Priority: P3)

Unauthenticated users cannot access the task dashboard. Authenticated sessions persist across browser tabs and moderate periods of inactivity.

**Why this priority**: Security hardening — important but not blocking the core CRUD workflow.

**Independent Test**: Open the dashboard URL without signing in. Verify redirect to sign-in page. Sign in, open a new tab to the dashboard. Verify already authenticated.

**Acceptance Scenarios**:

1. **Given** an unauthenticated user, **When** they navigate to the dashboard URL directly, **Then** they are redirected to the sign-in page.
2. **Given** a signed-in user, **When** they open the app in a new tab, **Then** they are still authenticated.
3. **Given** a signed-in user whose token has expired, **When** they make a request, **Then** they are redirected to sign in again.

---

### Edge Cases

- What happens when a user's session token expires mid-action? The system returns a clear "Session expired" message and redirects to sign-in.
- What happens if the database is temporarily unavailable? The system shows a user-friendly error page without exposing technical details.
- What if a user tries to access or modify another user's task via the API? The system returns a 403 Forbidden response.
- What happens when a user signs up with a very long email or password? The system enforces maximum length limits and shows validation errors.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create accounts with name, email, and password.
- **FR-002**: System MUST authenticate users via email and password, issuing a session token.
- **FR-003**: System MUST protect all task endpoints so only authenticated users can access them.
- **FR-004**: System MUST isolate task data per user — users can only see, edit, and delete their own tasks.
- **FR-005**: System MUST provide a REST API with endpoints for task CRUD: Create (POST), Read all (GET), Read one (GET), Update (PUT), Delete (DELETE), and Mark Complete (PATCH).
- **FR-006**: System MUST persist all task and user data in a database that survives application restarts.
- **FR-007**: System MUST validate all inputs: non-empty task titles, valid email format, minimum password length (8 characters).
- **FR-008**: System MUST provide a web-based frontend where users interact with tasks through a browser.
- **FR-009**: System MUST display appropriate error messages for all invalid operations (duplicate email, wrong password, empty title, non-existent task).
- **FR-010**: System MUST allow users to sign out, clearing their session.
- **FR-011**: System MUST hash passwords before storing them — plaintext passwords must never be persisted.
- **FR-012**: System MUST return proper HTTP status codes: 201 (created), 200 (success), 400 (bad request), 401 (unauthorized), 403 (forbidden), 404 (not found).

### Key Entities

- **User**: A registered person. Attributes: unique ID, name, email (unique), hashed password, created timestamp.
- **Task**: A todo item belonging to a user. Attributes: unique ID, owner (User), title, status (pending/completed), created timestamp, updated timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can sign up and see their personal task dashboard within 30 seconds of first visit.
- **SC-002**: Users can complete the full task lifecycle (add, view, edit, complete, delete) without encountering unhandled errors.
- **SC-003**: Task data persists across page refreshes, browser restarts, and re-logins.
- **SC-004**: Users cannot see, edit, or delete other users' tasks under any circumstance.
- **SC-005**: All API responses return within 2 seconds under normal load.
- **SC-006**: Invalid inputs (empty titles, bad emails, wrong passwords) produce clear, actionable error messages — never a raw error or stack trace.

## Scope

### In Scope

- User registration and authentication (sign up, sign in, sign out).
- Task CRUD via REST API with user isolation.
- Persistent database storage for users and tasks.
- Web-based frontend with task dashboard.
- Input validation and error handling on both frontend and backend.
- Password hashing and secure token-based sessions.

### Out of Scope

- Social login (Google, GitHub, etc.) — future enhancement.
- Email verification or password reset flow.
- Real-time updates (WebSockets) — future enhancement.
- Task sharing or collaboration between users.
- Task priorities, due dates, categories, or tags.
- Mobile-specific UI or native mobile app.
- Third-party AI integrations (reserved for Phase III).

## Assumptions

- Users access the app through a modern web browser (Chrome, Firefox, Safari, Edge).
- One user per email address — no shared accounts.
- Passwords must be at least 8 characters.
- Task titles have no maximum length restriction.
- The app will be deployed as a single-instance service initially (no horizontal scaling in Phase 2).
- All spec documents live in `phase-2/specs/`.

## Dependencies

- A hosted PostgreSQL-compatible database service for persistent storage.
- A web server capable of serving both the frontend and API.

## Risks

- **Data security**: User data and passwords must be handled securely. A breach would undermine trust. Mitigation: password hashing, token-based auth, user data isolation.
- **Scope creep**: Phase 2 should stay focused on core web CRUD + auth. Features like real-time sync, social login, or AI belong to later phases.
- **Migration from Phase 1**: Phase 1 was in-memory only. Phase 2 is a full rewrite with persistence and multi-user support, not a migration.
