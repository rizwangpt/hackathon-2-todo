"""Task model and in-memory store for the Todo app."""

from dataclasses import dataclass


@dataclass
class Task:
    """A single todo item."""

    id: int
    title: str
    is_completed: bool = False


class TodoStore:
    """Simple in-memory task storage."""

    def __init__(self) -> None:
        self._tasks: dict[int, Task] = {}
        self._next_id: int = 1

    def add(self, title: str) -> Task:
        task = Task(id=self._next_id, title=title)
        self._tasks[self._next_id] = task
        self._next_id += 1
        return task

    def get_all(self) -> list[Task]:
        return list(self._tasks.values())

    def get_by_id(self, task_id: int) -> Task | None:
        return self._tasks.get(task_id)

    def update(self, task_id: int, title: str) -> Task | None:
        task = self._tasks.get(task_id)
        if task:
            task.title = title
        return task

    def delete(self, task_id: int) -> bool:
        if task_id in self._tasks:
            del self._tasks[task_id]
            return True
        return False

    def mark_complete(self, task_id: int) -> Task | None:
        task = self._tasks.get(task_id)
        if task:
            task.is_completed = True
        return task
