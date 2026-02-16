# UI Pages: Phase 2 Todo App

**Feature**: phase-2-fullstack-web
**Created**: 2026-02-08

## Pages

### 1. Landing Page (`/`)

- App name and tagline
- "Sign In" and "Sign Up" buttons
- Redirects to dashboard if already authenticated

### 2. Sign Up Page (`/signup`)

- Form: Name, Email, Password
- "Sign Up" button
- Link: "Already have an account? Sign In"
- Validation errors shown inline

### 3. Sign In Page (`/signin`)

- Form: Email, Password
- "Sign In" button
- Link: "Don't have an account? Sign Up"
- Error message for invalid credentials

### 4. Dashboard (`/dashboard`) — Protected

- Header: App name, user name, "Sign Out" button
- "Add Task" input field with submit button
- Task list table: ID, Title, Status, Actions (Edit, Delete, Complete)
- Empty state: "No tasks yet. Add your first task!"
- Each task row has action buttons for edit, delete, mark complete
