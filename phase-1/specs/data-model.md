# Data Model: In-Memory Python Todo Console App

**Feature**: 001-inmemory-todo-cli
**Date**: 2026-02-08

## Entities

### Task

Represents a single todo item managed by the user.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | int | Unique, auto-incremented, >= 1 | Immutable identifier assigned at creation |
| title | str | Non-empty, stripped of leading/trailing whitespace | User-provided task description |
| description | str | Can be empty (defaults to "") | Optional additional detail for the task |
| is_completed | bool | Defaults to False | Completion status: False = pending, True = completed |

**Validation Rules**:
- `title` must be a non-empty string after stripping whitespace
- `id` is assigned by the repository, not by the user
- `is_completed` can only transition from `False` to `True` (marking complete); no "uncomplete" operation in Phase I

**State Transitions**:
```
[Created] → is_completed=False (pending)
         → is_completed=True  (completed) — via "Mark Complete"
```

### TaskRepository (Abstract Port)

Defines the contract for task storage, enabling implementation swapping (in-memory → database in Phase II).

| Operation | Input | Output | Error Case |
|-----------|-------|--------|------------|
| add | Task (without id) | Task (with assigned id) | InvalidInputError if title empty |
| get_all | — | list[Task] | — (returns empty list) |
| get_by_id | id: int | Task | TaskNotFoundError if id not found |
| update | id: int, title: str | Task | TaskNotFoundError; InvalidInputError if title empty |
| delete | id: int | None | TaskNotFoundError if id not found |
| mark_complete | id: int | Task | TaskNotFoundError; already completed info |

### InMemoryTaskRepository (Adapter)

Implements `TaskRepository` using a Python `dict[int, Task]` and an auto-incrementing counter.

| Internal State | Type | Description |
|----------------|------|-------------|
| _tasks | dict[int, Task] | Maps task ID to Task object |
| _next_id | int | Next available ID, starts at 1, increments on each add |

## Relationships

```
CLI (cli.py)
  └── uses → TodoService (service.py)
                └── uses → TaskRepository (repository.py) [abstract]
                              └── implemented by → InMemoryTaskRepository
                                                      └── stores → Task (models.py)
```

**Dependency Rule**: Dependencies point inward. CLI depends on Service, Service depends on Repository interface (not implementation). Domain models have zero outbound dependencies.
