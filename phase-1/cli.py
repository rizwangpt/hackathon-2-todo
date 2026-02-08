"""CLI interface for the Todo app."""

from rich.console import Console
from rich.table import Table

from models import TodoStore

console = Console()
store = TodoStore()


def show_menu() -> None:
    console.print("\n[bold]=== Todo App ===[/bold]")
    console.print("1. Add Task")
    console.print("2. View Tasks")
    console.print("3. Update Task")
    console.print("4. Delete Task")
    console.print("5. Mark Complete")
    console.print("6. Exit")


def handle_add() -> None:
    title = input("Enter task title: ").strip()
    if not title:
        console.print("[red]Error: Task title cannot be empty.[/red]")
        return
    task = store.add(title)
    console.print(f"[green]Task added successfully! (ID: {task.id})[/green]")


def handle_view() -> None:
    tasks = store.get_all()
    if not tasks:
        console.print("No tasks found.")
        return
    table = Table()
    table.add_column("ID", style="cyan")
    table.add_column("Title")
    table.add_column("Status")
    for task in tasks:
        status = "[green]Completed[/green]" if task.is_completed else "Pending"
        table.add_row(str(task.id), task.title, status)
    console.print(table)


def handle_update() -> None:
    raw = input("Enter task ID to update: ").strip()
    try:
        task_id = int(raw)
    except ValueError:
        console.print("[red]Error: Please enter a valid numeric ID.[/red]")
        return
    title = input("Enter new title: ").strip()
    if not title:
        console.print("[red]Error: Task title cannot be empty.[/red]")
        return
    task = store.update(task_id, title)
    if task is None:
        console.print(f"[red]Error: Task with ID {task_id} not found.[/red]")
    else:
        console.print(f"[green]Task {task_id} updated successfully![/green]")


def handle_delete() -> None:
    raw = input("Enter task ID to delete: ").strip()
    try:
        task_id = int(raw)
    except ValueError:
        console.print("[red]Error: Please enter a valid numeric ID.[/red]")
        return
    if store.delete(task_id):
        console.print(f"[green]Task {task_id} deleted successfully![/green]")
    else:
        console.print(f"[red]Error: Task with ID {task_id} not found.[/red]")


def handle_mark_complete() -> None:
    raw = input("Enter task ID to mark complete: ").strip()
    try:
        task_id = int(raw)
    except ValueError:
        console.print("[red]Error: Please enter a valid numeric ID.[/red]")
        return
    task = store.mark_complete(task_id)
    if task is None:
        console.print(f"[red]Error: Task with ID {task_id} not found.[/red]")
    elif task.is_completed:
        console.print(f"[green]Task {task_id} marked as completed![/green]")


def main() -> None:
    handlers = {
        "1": handle_add,
        "2": handle_view,
        "3": handle_update,
        "4": handle_delete,
        "5": handle_mark_complete,
    }
    while True:
        show_menu()
        choice = input("\nEnter choice: ").strip()
        if choice == "6":
            console.print("Goodbye! (Note: All tasks have been cleared from memory.)")
            break
        handler = handlers.get(choice)
        if handler:
            handler()
        else:
            console.print("[red]Invalid choice. Please enter a number between 1 and 6.[/red]")
