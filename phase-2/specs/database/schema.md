# Database Schema: Phase 2 Todo App

**Feature**: phase-2-fullstack-web
**Created**: 2026-02-08

## Tables

### users

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-incrementing user ID |
| name | VARCHAR(255) | NOT NULL | User's display name |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Login email |
| hashed_password | VARCHAR(255) | NOT NULL | Bcrypt-hashed password |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Account creation time |

**Indexes**:
- `users_email_idx` on `email` (unique) — fast lookup during sign-in

---

### tasks

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-incrementing task ID |
| user_id | INTEGER | NOT NULL, FOREIGN KEY → users(id) ON DELETE CASCADE | Task owner |
| title | VARCHAR(500) | NOT NULL | Task description |
| is_completed | BOOLEAN | NOT NULL, DEFAULT FALSE | Completion status |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Task creation time |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last modification time |

**Indexes**:
- `tasks_user_id_idx` on `user_id` — fast lookup of all tasks for a user

---

## User Isolation

All task queries MUST filter by `user_id` to ensure data isolation:

```
-- Get tasks: always scoped to current user
SELECT * FROM tasks WHERE user_id = :current_user_id;

-- Delete task: verify ownership
DELETE FROM tasks WHERE id = :task_id AND user_id = :current_user_id;
```

A user can never read, update, or delete another user's tasks. The `user_id` filter is applied at the query level, not just the application level.

## Cascade Behavior

When a user is deleted, all their tasks are automatically deleted (`ON DELETE CASCADE`).

## Relationships

```
users (1) ──── (many) tasks
  │                      │
  └── id ◄──── user_id ──┘
```
