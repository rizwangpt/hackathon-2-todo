# Research: In-Memory Python Todo Console App

**Feature**: 001-inmemory-todo-cli
**Date**: 2026-02-08
**Status**: Complete

## Research Items

### R1: Python CLI Interaction Pattern

**Decision**: Use a `while True` loop with `input()` for the interactive menu, combined with `rich` library for formatted table output.

**Rationale**: The user explicitly requested `rich` for beautiful CLI tables. A simple input loop is the most straightforward pattern for a menu-driven CLI. No need for `click`, `typer`, or `argparse` since this is an interactive (not command-line argument) app.

**Alternatives considered**:
- `argparse` / `click` / `typer`: These are for parsing CLI arguments, not interactive menus. Wrong tool for this use case.
- `prompt_toolkit`: Overkill for simple numbered menu selection.
- `curses`: Too low-level; not needed for simple text I/O.

### R2: In-Memory Storage Pattern

**Decision**: Use a Python `dict[int, Task]` as the storage backend, wrapped in a Repository class with an abstract base class (ABC) for future extensibility.

**Rationale**: Constitution Principle I (Incremental Evolution) mandates that business logic must be independent of storage. A repository abstraction with an in-memory implementation satisfies both Phase I constraints (no persistence) and future-proofing (Phase II can add a database implementation by swapping the adapter).

**Alternatives considered**:
- Plain `list[Task]`: O(n) lookups by ID; dict provides O(1).
- `dataclasses` with `__slots__`: Premature optimization for in-memory storage of small datasets.
- SQLite `:memory:`: Violates Phase I constraint of no database dependencies.

### R3: ID Generation Strategy

**Decision**: Use an auto-incrementing integer counter stored in the repository. Counter starts at 1 and increments monotonically. Deleted IDs are not reused.

**Rationale**: Simple, predictable, and sufficient for single-session in-memory use. Gap-free IDs would require tracking deleted IDs, adding unnecessary complexity for Phase I.

**Alternatives considered**:
- UUID: Harder for users to type in a CLI context.
- Re-using deleted IDs: Adds complexity; confusing if users remember old IDs.

### R4: Project Structure — Clean Architecture Layers

**Decision**: Four-layer structure under `phase-1/src/todo/`:
1. `models.py` — Domain entities (dataclass)
2. `repository.py` — Abstract port + in-memory adapter
3. `service.py` — Business logic / use cases
4. `cli.py` — Rich-based CLI interface (driving adapter)

**Rationale**: Constitution mandates Clean Architecture with inward-pointing dependencies. The user explicitly specified this structure. It enables Phase II to add a FastAPI adapter and PostgreSQL repository without touching business logic.

**Alternatives considered**:
- Single-file script: Violates DRY/SOLID and makes Phase II transition require a full rewrite.
- More granular modules (e.g., separate `exceptions.py`, `validators.py`): Over-engineering for Phase I scope. Can be extracted later if needed.

### R5: Python Packaging with UV

**Decision**: Initialize with `uv init --app` inside `phase-1/`, add `rich` dependency via `uv add rich`. Entry point via `[project.scripts]` in `pyproject.toml`.

**Rationale**: User explicitly specified UV as the package manager. `uv init --app` creates the correct project scaffold with `pyproject.toml`. Adding a script entry point enables `uv run todo` for clean execution.

**Alternatives considered**:
- Poetry: User specified UV; not an option.
- pip + setup.py: Legacy approach; UV is modern and faster.

### R6: Rich Library Usage

**Decision**: Use `rich.table.Table` for task list display and `rich.console.Console` for styled output (success messages in green, errors in red, headers in bold).

**Rationale**: User explicitly requested `rich` for beautiful CLI tables. Rich provides Table, styled text, and Panel components that make CLI output professional with minimal code.

**Alternatives considered**:
- `tabulate`: Less feature-rich than `rich`; user explicitly chose `rich`.
- Plain `print()`: Doesn't meet the "beautiful CLI tables" requirement.

### R7: Error Handling Strategy

**Decision**: Use custom exception classes (`TaskNotFoundError`, `InvalidInputError`) in the domain layer. The CLI layer catches these and displays user-friendly messages via `rich.console.Console.print()` with error styling.

**Rationale**: Constitution Principle II requires explicit error handling with typed exceptions. Domain exceptions keep the business layer clean while the CLI layer handles presentation.

**Alternatives considered**:
- Return codes / result tuples: Less Pythonic; exceptions are idiomatic Python.
- Generic `Exception`: Violates typed exception requirement from constitution.

### R8: Testing Framework

**Decision**: Use `pytest` with `pytest-cov` for unit and integration tests. Tests live in `phase-1/tests/` with separate `unit/` and `integration/` directories.

**Rationale**: Constitution Principle V mandates TDD with >80% coverage. `pytest` is the de facto Python testing standard and is specified in the constitution's Development Standards section.

**Alternatives considered**:
- `unittest`: More verbose; `pytest` is more concise and feature-rich.
- No tests: Violates constitution — non-negotiable.
