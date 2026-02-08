# Quickstart: In-Memory Python Todo Console App

**Feature**: 001-inmemory-todo-cli
**Date**: 2026-02-08

## Prerequisites

- Python 3.13 or higher
- UV package manager installed (`pip install uv` or via official installer)

## Setup

```bash
# Navigate to the phase-1 directory
cd phase-1

# Install dependencies (UV reads pyproject.toml automatically)
uv sync

# Run the application
uv run todo
```

## Usage

The app presents a numbered menu. Enter the number of your desired action:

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

### Add a Task
- Select `1`, enter a task title when prompted
- The task is created with a unique ID and "pending" status

### View Tasks
- Select `2` to see all tasks in a formatted table (ID, Title, Status)

### Update a Task
- Select `3`, enter the task ID and the new title

### Delete a Task
- Select `4`, enter the task ID to remove it

### Mark Complete
- Select `5`, enter the task ID to mark it as completed

### Exit
- Select `6` to exit the application (all tasks are lost — in-memory only)

## Project Structure

```
phase-1/
├── pyproject.toml          # UV project config, dependencies, entry point
├── src/
│   └── todo/
│       ├── __init__.py
│       ├── models.py       # Task dataclass
│       ├── repository.py   # Abstract repo + in-memory implementation
│       ├── service.py      # Business logic (CRUD operations)
│       └── cli.py          # Rich-based interactive CLI
└── tests/
    ├── __init__.py
    ├── unit/
    │   ├── __init__.py
    │   ├── test_models.py
    │   ├── test_repository.py
    │   └── test_service.py
    └── integration/
        ├── __init__.py
        └── test_cli.py
```

## Running Tests

```bash
cd phase-1
uv run pytest --cov=src/todo --cov-report=term-missing
```
