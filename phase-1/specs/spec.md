# Feature Specification: In-Memory Python Todo Console App

**Feature Branch**: `001-inmemory-todo-cli`
**Created**: 2026-02-08
**Status**: Draft
**Input**: User description: "Phase I: In-Memory Python Todo Console App — Core CRUD functionality, in-memory state management, CLI-based task management tool"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add a New Task (Priority: P1)

A user launches the todo app in their terminal and adds a new task by providing a title. The system assigns a unique ID and stores the task in memory with a default "pending" status. The user receives confirmation that the task was added successfully.

**Why this priority**: Adding tasks is the foundational operation — without it, no other functionality is useful. This is the entry point for all user interaction.

**Independent Test**: Can be fully tested by launching the app, selecting "Add", entering a task title, and verifying the task appears in the task list with a unique ID and "pending" status.

**Acceptance Scenarios**:

1. **Given** the app is running and the task list is empty, **When** the user selects "Add" and enters "Buy groceries", **Then** a new task with title "Buy groceries", a unique ID, and status "pending" is created and a success message is displayed.
2. **Given** the app is running and tasks already exist, **When** the user adds another task, **Then** the new task receives a unique ID that does not conflict with existing task IDs.
3. **Given** the app is running, **When** the user attempts to add a task with an empty title, **Then** the system displays an error message and does not create the task.

---

### User Story 2 - View All Tasks (Priority: P1)

A user wants to see all their current tasks. They select the "View" option, and the system displays a formatted list showing each task's ID, title, and status (pending or completed).

**Why this priority**: Viewing tasks is essential to confirm adds, updates, and completions. Users need visibility into their task list to use the app effectively.

**Independent Test**: Can be fully tested by adding one or more tasks, then selecting "View" and verifying that all tasks appear with correct ID, title, and status.

**Acceptance Scenarios**:

1. **Given** tasks exist in memory, **When** the user selects "View", **Then** all tasks are displayed in a formatted list showing ID, title, and status.
2. **Given** no tasks exist, **When** the user selects "View", **Then** a message indicating "No tasks found" is displayed.
3. **Given** tasks with mixed statuses exist (some pending, some completed), **When** the user views tasks, **Then** all tasks are shown with their correct current status.

---

### User Story 3 - Mark a Task as Complete (Priority: P2)

A user has finished a task and wants to mark it as done. They select "Mark Complete" and provide the task ID. The system updates the task's status from "pending" to "completed" and confirms the change.

**Why this priority**: Completing tasks is the core value proposition of a todo app — tracking what's done. It directly supports the user's workflow of managing their workload.

**Independent Test**: Can be fully tested by adding a task, noting its ID, selecting "Mark Complete", entering the ID, and verifying the task status changes to "completed" in the view.

**Acceptance Scenarios**:

1. **Given** a task with ID 1 exists and has status "pending", **When** the user selects "Mark Complete" and enters ID 1, **Then** the task's status changes to "completed" and a success message is displayed.
2. **Given** no task exists with ID 99, **When** the user tries to mark ID 99 as complete, **Then** an error message "Task not found" is displayed and no changes occur.
3. **Given** a task with ID 1 already has status "completed", **When** the user tries to mark it complete again, **Then** the system informs the user that the task is already completed.

---

### User Story 4 - Update a Task Title (Priority: P2)

A user realizes a task title needs correction or more detail. They select "Update", provide the task ID and a new title. The system updates the task and confirms the change.

**Why this priority**: Users frequently need to refine or correct task descriptions. This supports iterative task management without deleting and re-creating tasks.

**Independent Test**: Can be fully tested by adding a task, selecting "Update", providing the task ID and a new title, then viewing tasks to confirm the title changed.

**Acceptance Scenarios**:

1. **Given** a task with ID 1 and title "Buy groceries" exists, **When** the user selects "Update", enters ID 1, and provides new title "Buy groceries and cook dinner", **Then** the task title is updated and a success message is displayed.
2. **Given** no task exists with ID 99, **When** the user tries to update ID 99, **Then** an error message "Task not found" is displayed.
3. **Given** a task exists, **When** the user tries to update it with an empty title, **Then** the system displays an error message and the original title is preserved.

---

### User Story 5 - Delete a Task (Priority: P3)

A user wants to remove a task entirely from their list. They select "Delete" and provide the task ID. The system removes the task from memory and confirms the deletion.

**Why this priority**: Deletion is a cleanup operation. While important for list hygiene, it's less critical than adding, viewing, and completing tasks.

**Independent Test**: Can be fully tested by adding a task, selecting "Delete", providing the task ID, then viewing tasks to confirm it no longer appears.

**Acceptance Scenarios**:

1. **Given** a task with ID 1 exists, **When** the user selects "Delete" and enters ID 1, **Then** the task is removed from memory and a success message is displayed.
2. **Given** no task exists with ID 99, **When** the user tries to delete ID 99, **Then** an error message "Task not found" is displayed.
3. **Given** multiple tasks exist, **When** the user deletes one task, **Then** only that specific task is removed; all others remain unchanged.

---

### Edge Cases

- What happens when the user enters a non-numeric value for a task ID? The system displays an error message requesting a valid numeric ID.
- What happens when the user enters an extremely long task title? The system accepts it (no artificial character limit in Phase I).
- How does the system handle the user selecting an invalid menu option? The system displays an error message listing valid options and re-prompts.
- What happens when the user exits and restarts the app? All tasks are lost (in-memory only); this is expected behavior for Phase I.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a main menu with options: Add, View, Update, Delete, Mark Complete, and Exit.
- **FR-002**: System MUST allow users to add a new task by providing a title, automatically assigning a unique numeric ID and "pending" status.
- **FR-003**: System MUST display all tasks in a formatted list showing ID, title, and status when the user selects "View".
- **FR-004**: System MUST allow users to update a task's title by providing the task ID and new title.
- **FR-005**: System MUST allow users to delete a task by providing the task ID.
- **FR-006**: System MUST allow users to mark a task as completed by providing the task ID, changing its status from "pending" to "completed".
- **FR-007**: System MUST display appropriate error messages when the user provides a non-existent task ID for Update, Delete, or Mark Complete operations.
- **FR-008**: System MUST validate that task titles are non-empty before creating or updating a task.
- **FR-009**: System MUST validate that user input for task IDs is numeric, displaying an error for non-numeric input.
- **FR-010**: System MUST return to the main menu after each operation completes (loop until user selects Exit).
- **FR-011**: System MUST exit gracefully when the user selects the Exit option.
- **FR-012**: System MUST store all tasks in memory only — no file or database persistence.

### Key Entities

- **Task**: Represents a single todo item. Attributes: unique numeric ID, title (non-empty string), status ("pending" or "completed").
- **Task Store**: The in-memory collection of all tasks. Supports add, retrieve all, retrieve by ID, update, and delete operations.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add a new task and see it in the task list within a single interaction cycle (select Add, enter title, confirm, view).
- **SC-002**: Users can complete the full CRUD cycle (Add, View, Update, Mark Complete, Delete) without encountering unhandled errors.
- **SC-003**: All invalid inputs (empty titles, non-numeric IDs, non-existent task IDs, invalid menu choices) produce clear, actionable error messages rather than crashes.
- **SC-004**: The application runs continuously in a menu loop until the user explicitly chooses to exit.
- **SC-005**: 100% of acceptance scenarios defined in User Stories pass when tested manually.

## Scope

### In Scope

- CLI-based interactive todo application with menu-driven interface.
- Five core operations: Add, View, Update, Delete, Mark Complete.
- In-memory task storage using Python data structures.
- Input validation and graceful error handling for all user inputs.
- Clean, modular Python project structure following DRY and SOLID principles.
- Project managed with UV package manager (Python 3.13+).

### Out of Scope

- Persistent storage (JSON files, SQLite, cloud databases) — reserved for Phase II.
- User authentication or multi-user support.
- Web-based frontend or REST API endpoints — reserved for Phase II.
- Third-party AI integrations — reserved for Phase III.
- Task priorities, due dates, categories, or tags.
- Search or filter functionality.
- Undo/redo operations.

## Assumptions

- The user operates in a terminal environment that supports standard input/output.
- Python 3.13+ and UV are pre-installed on the user's system.
- Task IDs are auto-incremented integers starting from 1; deleted IDs are not reused within a session.
- The application is single-user, single-session — no concurrency concerns.
- The menu is text-based using numbered options (e.g., "1. Add Task", "2. View Tasks", etc.).
- Task status is binary: "pending" or "completed" (no intermediate states).
- `phase-1/` is the self-contained root for all Phase I code, specs, and tests.

## Dependencies

- Python 3.13 or higher runtime.
- UV package manager for project initialization and dependency management.
- No third-party library dependencies for Phase I (standard library only).

## Risks

- **Data loss on exit**: All tasks are lost when the application exits. This is intentional for Phase I but should be clearly communicated to users via the exit message.
- **No persistent ID tracking**: If task IDs are auto-incremented from a counter, deleting tasks may create gaps in IDs. This is acceptable for Phase I.
- **Scope creep**: Phase I must remain strictly in-memory CLI. Any persistence or web features belong to later phases.
