# REST API Specification: Phase 2 Todo App

**Feature**: phase-2-fullstack-web
**Created**: 2026-02-08

## Base URL

`/api/v1`

## Authentication Endpoints

### POST /auth/signup

Create a new user account.

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Success Response** (201 Created):
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "token": "<jwt_token>"
}
```

**Error Responses**:
- 400: `{"detail": "Email is required"}` / `{"detail": "Password must be at least 8 characters"}`
- 409: `{"detail": "An account with this email already exists"}`

---

### POST /auth/signin

Authenticate an existing user.

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Success Response** (200 OK):
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "token": "<jwt_token>"
}
```

**Error Responses**:
- 401: `{"detail": "Invalid email or password"}`

---

### POST /auth/signout

End the current session.

**Headers**: `Authorization: Bearer <token>`

**Success Response** (200 OK):
```json
{"message": "Signed out successfully"}
```

---

## Task Endpoints

All task endpoints require `Authorization: Bearer <token>` header. Tasks are automatically scoped to the authenticated user.

### GET /tasks

Get all tasks for the authenticated user.

**Success Response** (200 OK):
```json
[
  {
    "id": 1,
    "title": "Buy groceries",
    "is_completed": false,
    "created_at": "2026-02-08T10:00:00Z",
    "updated_at": "2026-02-08T10:00:00Z"
  }
]
```

---

### POST /tasks

Create a new task.

**Request Body**:
```json
{
  "title": "Buy groceries"
}
```

**Success Response** (201 Created):
```json
{
  "id": 1,
  "title": "Buy groceries",
  "is_completed": false,
  "created_at": "2026-02-08T10:00:00Z",
  "updated_at": "2026-02-08T10:00:00Z"
}
```

**Error Responses**:
- 400: `{"detail": "Task title cannot be empty"}`
- 401: `{"detail": "Not authenticated"}`

---

### GET /tasks/{id}

Get a single task by ID.

**Success Response** (200 OK): Single task object.

**Error Responses**:
- 404: `{"detail": "Task not found"}`
- 403: `{"detail": "Forbidden"}` (if task belongs to another user)

---

### PUT /tasks/{id}

Update a task's title.

**Request Body**:
```json
{
  "title": "Buy groceries and cook dinner"
}
```

**Success Response** (200 OK): Updated task object.

**Error Responses**:
- 400: `{"detail": "Task title cannot be empty"}`
- 404: `{"detail": "Task not found"}`

---

### DELETE /tasks/{id}

Delete a task.

**Success Response** (200 OK):
```json
{"message": "Task deleted successfully"}
```

**Error Responses**:
- 404: `{"detail": "Task not found"}`

---

### PATCH /tasks/{id}/complete

Mark a task as completed.

**Success Response** (200 OK): Updated task object with `is_completed: true`.

**Error Responses**:
- 404: `{"detail": "Task not found"}`

---

## Common Headers

| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes (task endpoints) | `Bearer <jwt_token>` |
| Content-Type | Yes (POST/PUT) | `application/json` |

## HTTP Status Code Summary

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request (validation error) |
| 401 | Not authenticated |
| 403 | Forbidden (wrong user) |
| 404 | Not found |
| 409 | Conflict (duplicate email) |
