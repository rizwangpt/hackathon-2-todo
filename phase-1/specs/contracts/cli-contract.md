# CLI Contract: In-Memory Todo Console App

**Feature**: 001-inmemory-todo-cli
**Date**: 2026-02-08

## Overview

This is a CLI application (no HTTP APIs in Phase I). The contract defines the user-facing input/output behavior of the interactive menu.

## Menu Contract

### Main Menu

**Output**:
```
=== Todo App ===
1. Add Task
2. View Tasks
3. Update Task
4. Delete Task
5. Mark Complete
6. Exit

Enter choice:
```

**Input**: Single integer (1-6)
**Error**: "Invalid choice. Please enter a number between 1 and 6."

---

### 1. Add Task

**Prompt**: `Enter task title: `
**Input**: Non-empty string
**Success Output**: `Task added successfully! (ID: {id})`
**Error Output**: `Error: Task title cannot be empty.`

---

### 2. View Tasks

**When tasks exist** — Rich table output:
```
┌────┬──────────────────┬───────────┐
│ ID │ Title            │ Status    │
├────┼──────────────────┼───────────┤
│ 1  │ Buy groceries    │ Pending   │
│ 2  │ Walk the dog     │ Completed │
└────┴──────────────────┴───────────┘
```

**When no tasks exist**: `No tasks found.`

---

### 3. Update Task

**Prompt 1**: `Enter task ID to update: `
**Prompt 2**: `Enter new title: `
**Input**: Numeric ID, then non-empty string
**Success Output**: `Task {id} updated successfully!`
**Error — invalid ID format**: `Error: Please enter a valid numeric ID.`
**Error — ID not found**: `Error: Task with ID {id} not found.`
**Error — empty title**: `Error: Task title cannot be empty.`

---

### 4. Delete Task

**Prompt**: `Enter task ID to delete: `
**Input**: Numeric ID
**Success Output**: `Task {id} deleted successfully!`
**Error — invalid ID format**: `Error: Please enter a valid numeric ID.`
**Error — ID not found**: `Error: Task with ID {id} not found.`

---

### 5. Mark Complete

**Prompt**: `Enter task ID to mark complete: `
**Input**: Numeric ID
**Success Output**: `Task {id} marked as completed!`
**Error — invalid ID format**: `Error: Please enter a valid numeric ID.`
**Error — ID not found**: `Error: Task with ID {id} not found.`
**Error — already completed**: `Task {id} is already completed.`

---

### 6. Exit

**Output**: `Goodbye! (Note: All tasks have been cleared from memory.)`
**Behavior**: Application terminates with exit code 0.

## Service Layer Contract

### TodoService

| Method | Parameters | Returns | Raises |
|--------|------------|---------|--------|
| add_task | title: str | Task | InvalidInputError |
| get_all_tasks | — | list[Task] | — |
| get_task | task_id: int | Task | TaskNotFoundError |
| update_task | task_id: int, title: str | Task | TaskNotFoundError, InvalidInputError |
| delete_task | task_id: int | None | TaskNotFoundError |
| mark_complete | task_id: int | Task | TaskNotFoundError |

### Custom Exceptions

| Exception | Base | Usage |
|-----------|------|-------|
| TaskNotFoundError | Exception | Raised when task ID does not exist in repository |
| InvalidInputError | Exception | Raised when title is empty or input validation fails |
