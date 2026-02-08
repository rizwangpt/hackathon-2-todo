# Tasks: In-Memory Python Todo Console App

**Input**: Design documents from `phase-1/specs/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Included — Constitution Principle V (Test-First Discipline) mandates TDD with >80% coverage. Tests are written before implementation (Red → Green → Refactor).

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

All source code under `phase-1/` (the Phase I root):
- **Source**: `src/todo/`
- **Tests**: `tests/`
- **Specs**: `specs/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the UV project, install dependencies, create directory scaffolding

- [x] T001 Initialize UV project by running `uv init --app` inside `phase-1/` directory, then update `pyproject.toml` to set `requires-python = ">=3.13"`, add `[project.scripts]` entry `todo = "todo.cli:main"`, and set the project name to `todo-cli`
- [x] T002 Install dependencies by running `uv add rich` and `uv add --dev pytest pytest-cov` inside `phase-1/`
- [x] T003 Create source package structure: `phase-1/src/todo/__init__.py` (empty, makes `todo` a package)
- [x] T004 [P] Create test directory structure: `phase-1/tests/__init__.py`, `phase-1/tests/unit/__init__.py`, `phase-1/tests/integration/__init__.py` (all empty init files)

**Checkpoint**: `uv run python -c "import todo"` succeeds from `phase-1/` directory

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain model, exceptions, and repository abstraction — shared by ALL user stories

**CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundation

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T005 [P] Write unit tests for Task model in `phase-1/tests/unit/test_models.py`: test Task creation with all fields, test default values (is_completed=False, description=""), test field types are correct
- [ ] T006 [P] Write unit tests for InMemoryTaskRepository in `phase-1/tests/unit/test_repository.py`: test add returns Task with assigned ID, test get_all returns empty list initially, test get_by_id raises TaskNotFoundError for missing ID, test auto-incrementing IDs, test delete removes task, test update changes title, test mark_complete changes is_completed
- [ ] T007 [P] Write unit tests for custom exceptions in `phase-1/tests/unit/test_models.py` (append to same file): test TaskNotFoundError is an Exception subclass, test InvalidInputError is an Exception subclass

### Implementation for Foundation

- [ ] T008 [P] Implement Task dataclass in `phase-1/src/todo/models.py`: fields `id: int`, `title: str`, `description: str = ""`, `is_completed: bool = False` using `@dataclass` with full type hints and docstring
- [ ] T009 [P] Implement custom exceptions in `phase-1/src/todo/exceptions.py`: `TaskNotFoundError(Exception)` with task_id attribute, `InvalidInputError(Exception)` with message attribute
- [ ] T010 Implement abstract `TaskRepository(ABC)` and `InMemoryTaskRepository` in `phase-1/src/todo/repository.py`: abstract methods `add()`, `get_all()`, `get_by_id()`, `update()`, `delete()`, `mark_complete()` per data-model.md contract; InMemoryTaskRepository uses `_tasks: dict[int, Task]` and `_next_id: int` counter starting at 1 (depends on T008, T009)

**Checkpoint**: `uv run pytest tests/unit/test_models.py tests/unit/test_repository.py -v` — all tests GREEN from `phase-1/`

---

## Phase 3: User Story 1 — Add a New Task (Priority: P1) MVP

**Goal**: User can add a task by providing a title; system assigns unique ID and "pending" status

**Independent Test**: Launch app → select "Add" → enter title → verify task stored with unique ID and pending status

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T011 [P] [US1] Write unit tests for `TodoService.add_task()` in `phase-1/tests/unit/test_service.py`: test adding a task with valid title returns Task with ID and is_completed=False, test adding with empty title raises InvalidInputError, test adding with whitespace-only title raises InvalidInputError

### Implementation for User Story 1

- [ ] T012 [US1] Implement `TodoService.add_task(title: str) -> Task` in `phase-1/src/todo/service.py`: create TodoService class with `__init__(self, repository: TaskRepository)` constructor injection, validate title is non-empty after strip, delegate to repository.add() (depends on T010)
- [ ] T013 [US1] Implement add task CLI handler in `phase-1/src/todo/cli.py`: create `TodoCLI` class with `__init__` that wires TodoService with InMemoryTaskRepository, implement `_handle_add()` that prompts for title via `input()`, calls service.add_task(), displays success with Rich console in green or error in red; implement `main()` entry point function (depends on T012)

**Checkpoint**: `uv run pytest tests/unit/test_service.py -v -k "add"` — add tests GREEN; app can add a task via menu option 1

---

## Phase 4: User Story 2 — View All Tasks (Priority: P1) MVP

**Goal**: User can view all tasks in a formatted Rich table showing ID, Title, and Status

**Independent Test**: Add tasks → select "View" → see formatted table with all tasks; also test empty list message

### Tests for User Story 2

- [ ] T014 [P] [US2] Write unit tests for `TodoService.get_all_tasks()` in `phase-1/tests/unit/test_service.py` (append): test returns empty list when no tasks, test returns all added tasks, test returns tasks with correct status values

### Implementation for User Story 2

- [ ] T015 [US2] Implement `TodoService.get_all_tasks() -> list[Task]` in `phase-1/src/todo/service.py` (append to existing class): delegate to repository.get_all() (depends on T012 for class existence)
- [ ] T016 [US2] Implement view tasks CLI handler in `phase-1/src/todo/cli.py` (append): add `_handle_view()` that calls service.get_all_tasks(), displays Rich Table with columns ID/Title/Status per cli-contract.md, shows "No tasks found." when empty; wire into main menu loop with option 2 and Exit with option 6 (depends on T015)

**Checkpoint**: `uv run pytest tests/unit/test_service.py -v -k "get_all"` — view tests GREEN; `uv run todo` shows menu, can add and view tasks, exit works

---

## Phase 5: User Story 3 — Mark a Task as Complete (Priority: P2)

**Goal**: User can mark a pending task as completed by providing its ID

**Independent Test**: Add task → note ID → select "Mark Complete" → enter ID → view tasks to confirm status changed

### Tests for User Story 3

- [ ] T017 [P] [US3] Write unit tests for `TodoService.mark_complete()` in `phase-1/tests/unit/test_service.py` (append): test marks pending task as completed, test raises TaskNotFoundError for non-existent ID, test informs when task is already completed

### Implementation for User Story 3

- [ ] T018 [US3] Implement `TodoService.mark_complete(task_id: int) -> Task` in `phase-1/src/todo/service.py` (append): delegate to repository.mark_complete(), raise TaskNotFoundError if not found (depends on T012)
- [ ] T019 [US3] Implement mark complete CLI handler in `phase-1/src/todo/cli.py` (append): add `_handle_mark_complete()` that prompts for task ID, validates numeric input, calls service.mark_complete(), displays success/error with Rich styling per cli-contract.md; wire into main menu as option 5 (depends on T018)

**Checkpoint**: `uv run pytest tests/unit/test_service.py -v -k "mark_complete"` — mark complete tests GREEN; full flow works in CLI

---

## Phase 6: User Story 4 — Update a Task Title (Priority: P2)

**Goal**: User can update an existing task's title by providing its ID and new title

**Independent Test**: Add task → select "Update" → enter ID and new title → view tasks to confirm title changed

### Tests for User Story 4

- [ ] T020 [P] [US4] Write unit tests for `TodoService.update_task()` in `phase-1/tests/unit/test_service.py` (append): test updates title successfully, test raises TaskNotFoundError for non-existent ID, test raises InvalidInputError for empty new title

### Implementation for User Story 4

- [ ] T021 [US4] Implement `TodoService.update_task(task_id: int, title: str) -> Task` in `phase-1/src/todo/service.py` (append): validate title non-empty, delegate to repository.update() (depends on T012)
- [ ] T022 [US4] Implement update task CLI handler in `phase-1/src/todo/cli.py` (append): add `_handle_update()` that prompts for task ID then new title, validates inputs, calls service.update_task(), displays success/error per cli-contract.md; wire into main menu as option 3 (depends on T021)

**Checkpoint**: `uv run pytest tests/unit/test_service.py -v -k "update"` — update tests GREEN; update works in CLI

---

## Phase 7: User Story 5 — Delete a Task (Priority: P3)

**Goal**: User can remove a task entirely by providing its ID

**Independent Test**: Add task → select "Delete" → enter ID → view tasks to confirm task removed

### Tests for User Story 5

- [ ] T023 [P] [US5] Write unit tests for `TodoService.delete_task()` in `phase-1/tests/unit/test_service.py` (append): test deletes existing task, test raises TaskNotFoundError for non-existent ID, test other tasks remain after deletion

### Implementation for User Story 5

- [ ] T024 [US5] Implement `TodoService.delete_task(task_id: int) -> None` in `phase-1/src/todo/service.py` (append): delegate to repository.delete() (depends on T012)
- [ ] T025 [US5] Implement delete task CLI handler in `phase-1/src/todo/cli.py` (append): add `_handle_delete()` that prompts for task ID, validates numeric input, calls service.delete_task(), displays success/error per cli-contract.md; wire into main menu as option 4 (depends on T024)

**Checkpoint**: `uv run pytest tests/unit/test_service.py -v -k "delete"` — delete tests GREEN; delete works in CLI

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Integration tests, edge cases, type checking, final validation

- [ ] T026 [P] Write integration tests in `phase-1/tests/integration/test_cli.py`: test full CRUD cycle (add → view → update → mark complete → delete → view), test invalid menu choices produce error messages, test non-numeric ID input handling, test empty title rejection across add and update
- [ ] T027 [P] Add type hints verification: ensure all functions have complete type annotations, add `py.typed` marker file at `phase-1/src/todo/py.typed`
- [ ] T028 Run full test suite and validate coverage: `uv run pytest --cov=src/todo --cov-report=term-missing` from `phase-1/`, verify >80% coverage on all modules
- [ ] T029 Run quickstart.md validation: verify `uv run todo` launches correctly, test each menu option manually per quickstart.md instructions

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup ──────────────┐
                              ▼
Phase 2: Foundational ───────┐
                              ├─► Phase 3: US1 Add (P1) ──► Phase 4: US2 View (P1)
                              │                                       │
                              │   ┌───────────────────────────────────┘
                              │   ▼
                              ├─► Phase 5: US3 Mark Complete (P2) ─┐
                              │                                     ├─► Phase 8: Polish
                              ├─► Phase 6: US4 Update (P2) ────────┤
                              │                                     │
                              └─► Phase 7: US5 Delete (P3) ────────┘
```

### User Story Dependencies

- **US1 (Add)**: Depends on Foundation only — no other story dependencies
- **US2 (View)**: Depends on US1 (needs add to have data to view, plus cli.py class exists from US1)
- **US3 (Mark Complete)**: Depends on Foundation — independent of other stories (can test with direct repo adds)
- **US4 (Update)**: Depends on Foundation — independent of other stories
- **US5 (Delete)**: Depends on Foundation — independent of other stories
- US3, US4, US5 can run in parallel after Foundation, but practically depend on US1's cli.py scaffold

### Within Each User Story

1. Tests FIRST → must FAIL (Red phase)
2. Implementation → tests must PASS (Green phase)
3. Verify checkpoint before moving to next story

### Parallel Opportunities

- T005, T006, T007 can run in parallel (different test files)
- T008, T009 can run in parallel (different source files)
- T011, T014, T017, T020, T023 could theoretically run in parallel (test files) but practically sequential since they append to same file
- T026, T027 can run in parallel (different files)

---

## Parallel Example: Foundation Phase

```bash
# Write all foundation tests in parallel:
Task T005: "Unit tests for Task model in tests/unit/test_models.py"
Task T006: "Unit tests for InMemoryTaskRepository in tests/unit/test_repository.py"
Task T007: "Unit tests for exceptions in tests/unit/test_models.py"

# Write all domain implementations in parallel:
Task T008: "Task dataclass in src/todo/models.py"
Task T009: "Custom exceptions in src/todo/exceptions.py"

# Then sequentially (depends on T008, T009):
Task T010: "Repository in src/todo/repository.py"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T010) — CRITICAL GATE
3. Complete Phase 3: User Story 1 — Add (T011-T013)
4. Complete Phase 4: User Story 2 — View (T014-T016)
5. **STOP and VALIDATE**: App can add and view tasks via `uv run todo`
6. This is a functional MVP — delivers core value

### Full Delivery

7. Phase 5: Mark Complete (T017-T019)
8. Phase 6: Update (T020-T022)
9. Phase 7: Delete (T023-T025)
10. Phase 8: Polish (T026-T029)
11. **FINAL**: Full CRUD cycle works, >80% coverage, all acceptance scenarios pass

---

## Notes

- All 29 tasks target the `phase-1/` directory
- TDD is mandatory per constitution — every implementation task has a preceding test task
- Tests append to `test_service.py` to keep the service test file cohesive
- The `cli.py` file grows incrementally — each story adds one handler method
- Commit after each phase checkpoint for clean git history
- Each story phase can be independently verified before proceeding
