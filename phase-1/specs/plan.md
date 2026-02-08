# Implementation Plan: In-Memory Python Todo Console App

**Branch**: `001-inmemory-todo-cli` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `phase-1/specs/spec.md`

## Summary

Build a modular, type-safe CLI Todo application in the `phase-1/` directory using Python 3.13+ with UV package manager. The app provides CRUD operations (Add, View, Update, Delete, Mark Complete) with in-memory storage, following Clean Architecture with a repository abstraction layer for future phase extensibility. The `rich` library provides formatted table output.

## Technical Context

**Language/Version**: Python 3.13+
**Primary Dependencies**: rich (CLI table formatting), pytest + pytest-cov (testing)
**Storage**: In-memory (`dict[int, Task]`) via repository pattern
**Testing**: pytest with pytest-cov, >80% coverage target
**Target Platform**: Cross-platform terminal (Windows, macOS, Linux)
**Project Type**: Single project (CLI application)
**Performance Goals**: Instant response for all operations (in-memory, single-user)
**Constraints**: No file I/O, no database, no network; stdlib + rich only
**Scale/Scope**: Single-user, single-session, <100 tasks typical

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Incremental Evolution | PASS | Repository abstraction enables Phase II database swap without touching business logic |
| II. Production-Ready Standards | PASS | Type hints (mypy strict), structured error handling with typed exceptions, docstrings |
| III. AI-Native Workflow | PASS | ADR/PHR generated, all decisions documented |
| IV. Scalability & Portability | PASS | 12-factor config externalization (entry point in pyproject.toml); containerization-ready project structure |
| V. Test-First Discipline | PASS | pytest with >80% coverage; TDD workflow (red-green-refactor) planned |
| VI. API Contract Stability | N/A | No HTTP APIs in Phase I; CLI contract documented in contracts/ |
| VII. Cloud-Native Deployment | N/A | Phase I is local CLI only |
| VIII. Observability | PARTIAL | Structured logging deferred to Phase II; basic console output sufficient for CLI |

**Gate Result**: PASS — All applicable principles satisfied. Principle VIII is partially met (acceptable for Phase I CLI scope).

## Project Structure

### Documentation (this feature)

```text
phase-1/specs/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── cli-contract.md  # CLI input/output contract
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (phase-1/)

```text
phase-1/
├── pyproject.toml              # UV project config, dependencies, scripts
├── src/
│   └── todo/
│       ├── __init__.py         # Package init
│       ├── models.py           # Task dataclass (domain entity)
│       ├── exceptions.py       # TaskNotFoundError, InvalidInputError
│       ├── repository.py       # Abstract TaskRepository + InMemoryTaskRepository
│       ├── service.py          # TodoService (business logic / use cases)
│       └── cli.py              # Rich-based interactive CLI (entry point)
└── tests/
    ├── __init__.py
    ├── unit/
    │   ├── __init__.py
    │   ├── test_models.py      # Task dataclass validation tests
    │   ├── test_repository.py  # InMemoryTaskRepository tests
    │   └── test_service.py     # TodoService business logic tests
    └── integration/
        ├── __init__.py
        └── test_cli.py         # End-to-end CLI interaction tests
```

**Structure Decision**: Single project layout under `phase-1/` with Clean Architecture layers (models → repository → service → cli). The `src/todo/` layout with `pyproject.toml` follows modern Python packaging standards. UV manages the project. Tests mirror the source structure with unit and integration separation.

## Architecture Layers

### Layer 1: Domain Models (`models.py`)

- `Task` dataclass with `id`, `title`, `description`, `is_completed` fields
- Pure data — no dependencies on other layers
- Type-safe with full annotations

### Layer 2: Exceptions (`exceptions.py`)

- `TaskNotFoundError(Exception)` — raised when task ID not found
- `InvalidInputError(Exception)` — raised when validation fails (empty title)

### Layer 3: Repository (`repository.py`)

- `TaskRepository(ABC)` — abstract base class defining the storage port
  - Methods: `add()`, `get_all()`, `get_by_id()`, `update()`, `delete()`, `mark_complete()`
- `InMemoryTaskRepository(TaskRepository)` — concrete adapter
  - Internal: `_tasks: dict[int, Task]`, `_next_id: int`
  - All operations are O(1) via dict lookup

### Layer 4: Service (`service.py`)

- `TodoService` — orchestrates business logic
  - Receives `TaskRepository` via constructor injection (dependency inversion)
  - Validates inputs before delegating to repository
  - Raises domain exceptions for error cases

### Layer 5: CLI (`cli.py`)

- `TodoCLI` — interactive menu loop
  - Uses `rich.console.Console` for styled output
  - Uses `rich.table.Table` for task list display
  - Catches domain exceptions and displays user-friendly error messages
  - Entry point function `main()` wired in `pyproject.toml`

## Dependency Flow

```
cli.py → service.py → repository.py (abstract) ← InMemoryTaskRepository
                            ↓
                       models.py (Task)
```

Dependencies always point inward. CLI never touches repository directly. Service only knows the abstract interface.

## Complexity Tracking

> No constitution violations requiring justification.

| Decision | Rationale | Simpler Alternative Rejected |
|----------|-----------|------------------------------|
| Repository abstraction | Constitution Principle I mandates phase-transition readiness | Direct dict access would require rewrite in Phase II |
| Separate exceptions module | Constitution Principle II requires typed exceptions | Inline ValueError would lose domain semantics |
| Rich library | User explicitly requested beautiful CLI tables | Plain print() doesn't meet user's stated requirement |
