"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { isAuthenticated, removeToken } from "@/lib/auth";

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
  priority: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

type Filter = "all" | "pending" | "completed";

const PRIORITY_COLORS: Record<string, string> = {
  high: "border-l-red-500",
  medium: "border-l-amber-400",
  low: "border-l-emerald-500",
};

const PRIORITY_BADGE: Record<string, string> = {
  high: "bg-red-50 text-red-600 border border-red-100",
  medium: "bg-amber-50 text-amber-600 border border-amber-100",
  low: "bg-emerald-50 text-emerald-600 border border-emerald-100",
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-400",
  low: "bg-emerald-500",
};

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toDateString());
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (d.toDateString() === now.toDateString()) return "Today";
  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState("medium");
  const [editDueDate, setEditDueDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/signin");
      return;
    }
    fetchTasks();
  }, [router]);

  async function fetchTasks() {
    try {
      const data = await apiFetch<Task[]>("/tasks/");
      setTasks(data);
    } catch (err: unknown) {
      const apiErr = err as { status?: number };
      if (apiErr.status === 401) {
        removeToken();
        router.replace("/signin");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    setError("");
    const title = newTitle.trim();
    if (!title) {
      setError("Task title cannot be empty");
      return;
    }

    try {
      const task = await apiFetch<Task>("/tasks/", {
        method: "POST",
        body: JSON.stringify({
          title,
          priority: newPriority,
          due_date: newDueDate || null,
        }),
      });
      setTasks((prev) => [...prev, task]);
      setNewTitle("");
      setNewPriority("medium");
      setNewDueDate("");
    } catch (err: unknown) {
      const apiErr = err as { detail?: string };
      setError(apiErr.detail || "Failed to add task");
    }
  }

  async function handleDelete(taskId: number) {
    try {
      await apiFetch(`/tasks/${taskId}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err: unknown) {
      const apiErr = err as { detail?: string };
      setError(apiErr.detail || "Failed to delete task");
    }
  }

  async function handleComplete(taskId: number) {
    try {
      const updated = await apiFetch<Task>(`/tasks/${taskId}/complete`, {
        method: "PATCH",
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err: unknown) {
      const apiErr = err as { detail?: string };
      setError(apiErr.detail || "Failed to complete task");
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditDueDate(task.due_date || "");
  }

  async function handleEditSave(taskId: number) {
    const title = editTitle.trim();
    if (!title) {
      setError("Task title cannot be empty");
      return;
    }

    try {
      const updated = await apiFetch<Task>(`/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          priority: editPriority,
          due_date: editDueDate || null,
        }),
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      setEditingId(null);
    } catch (err: unknown) {
      const apiErr = err as { detail?: string };
      setError(apiErr.detail || "Failed to update task");
    }
  }

  function handleSignOut() {
    removeToken();
    router.push("/");
  }

  const filteredTasks = tasks
    .filter((t) => {
      if (filter === "pending") return !t.is_completed;
      if (filter === "completed") return t.is_completed;
      return true;
    })
    .filter((t) =>
      searchQuery ? t.title.toLowerCase().includes(searchQuery.toLowerCase()) : true
    );

  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => !t.is_completed).length,
    completed: tasks.filter((t) => t.is_completed).length,
  };

  const overdueTasks = tasks.filter(
    (t) => !t.is_completed && isOverdue(t.due_date)
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-lavender-50 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <svg className="w-8 h-8 animate-spin mx-auto text-lavender-500 mb-3" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-lavender-500 font-medium">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  const NAV_ITEMS: { key: Filter; label: string; icon: React.ReactNode }[] = [
    {
      key: "all",
      label: "All Tasks",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        </svg>
      ),
    },
    {
      key: "pending",
      label: "Pending",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      key: "completed",
      label: "Completed",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-lavender-50/50 flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-0 overflow-hidden"
        } bg-gradient-to-b from-deep-950 to-purple-950 text-white flex flex-col min-h-screen shrink-0 transition-all duration-300`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-lavender-500 rounded-lg flex items-center justify-center shrink-0">
              <svg className="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight">TaskFlow</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 custom-scrollbar overflow-auto">
          <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-widest px-3 pt-2 pb-1.5">
            Tasks
          </p>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex justify-between items-center text-sm ${
                filter === item.key
                  ? "bg-lavender-500/20 text-white shadow-sm"
                  : "text-purple-300/80 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  filter === item.key
                    ? "bg-lavender-500/30 text-lavender-200"
                    : "bg-white/5 text-purple-400"
                }`}
              >
                {counts[item.key]}
              </span>
            </button>
          ))}

          {overdueTasks > 0 && (
            <>
              <div className="border-t border-white/5 my-3"></div>
              <div className="px-3 py-2 bg-red-500/10 rounded-xl border border-red-500/20">
                <div className="flex items-center gap-2 text-red-300 text-xs font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  {overdueTasks} overdue task{overdueTasks > 1 ? "s" : ""}
                </div>
              </div>
            </>
          )}
        </nav>

        {/* Sign out */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleSignOut}
            className="w-full text-left px-3 py-2.5 text-purple-300/80 hover:bg-white/5 hover:text-white rounded-xl transition-all flex items-center gap-2.5 text-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top header */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {filter === "all"
                  ? "All Tasks"
                  : filter === "pending"
                    ? "Pending Tasks"
                    : "Completed Tasks"}
              </h2>
              <p className="text-xs text-gray-400">
                {filteredTasks.length} task{filteredTasks.length !== 1 ? "s" : ""}
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-xs w-full">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-lavender-500 focus:border-lavender-500 outline-none transition-all text-gray-900 bg-gray-50/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 overflow-auto p-6 custom-scrollbar">
          {/* Stats cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 animate-fade-in">
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Total</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{counts.all}</p>
                </div>
                <div className="w-10 h-10 bg-lavender-50 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-lavender-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Pending</p>
                  <p className="text-2xl font-bold text-amber-500 mt-1">{counts.pending}</p>
                </div>
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Done</p>
                  <p className="text-2xl font-bold text-emerald-500 mt-1">{counts.completed}</p>
                </div>
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Add task form */}
          <form
            onSubmit={handleAddTask}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-6 animate-fade-in"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-lavender-100 rounded-md flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-lavender-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-gray-700">New Task</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="flex-1 min-w-[200px] px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-lavender-500 focus:border-lavender-500 outline-none transition-all text-gray-900 bg-gray-50/50 text-sm"
              />
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-lavender-500 focus:border-lavender-500 outline-none transition-all text-gray-700 bg-gray-50/50 text-sm"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-lavender-500 focus:border-lavender-500 outline-none transition-all text-gray-700 bg-gray-50/50 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-lavender-500 hover:bg-lavender-400 text-white font-semibold rounded-xl transition-all cursor-pointer text-sm shadow-sm"
              >
                Add Task
              </button>
            </div>
            {error && (
              <div className="mt-3 flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl border border-red-100">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}
          </form>

          {/* Task list */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-20 animate-fade-in">
              <div className="w-16 h-16 bg-lavender-50 rounded-2xl mx-auto flex items-center justify-center mb-4 border border-lavender-100">
                <svg className="w-8 h-8 text-lavender-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-gray-700 font-semibold text-lg mb-1">
                {searchQuery ? "No matching tasks" : "No tasks yet"}
              </h3>
              <p className="text-gray-400 text-sm">
                {searchQuery
                  ? `No tasks match "${searchQuery}"`
                  : filter === "all"
                    ? "Create your first task above to get started!"
                    : `No ${filter} tasks to show.`}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task, index) => (
                <div
                  key={task.id}
                  className={`task-card bg-white rounded-xl p-4 border border-gray-100 border-l-[3px] ${
                    PRIORITY_COLORS[task.priority] || "border-l-gray-300"
                  } ${task.is_completed ? "opacity-60" : ""} animate-fade-in`}
                  style={{ animationDelay: `${index * 0.03}s`, animationFillMode: "both" }}
                >
                  {editingId === task.id ? (
                    /* Edit mode */
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleEditSave(task.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-lavender-500 focus:border-lavender-500 outline-none text-gray-900 text-sm bg-gray-50/50"
                        autoFocus
                      />
                      <div className="flex gap-3 items-center">
                        <select
                          value={editPriority}
                          onChange={(e) => setEditPriority(e.target.value)}
                          className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-lavender-500 outline-none text-gray-700 bg-gray-50/50"
                        >
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(e) => setEditDueDate(e.target.value)}
                          className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-lavender-500 outline-none text-gray-700 bg-gray-50/50"
                        />
                        <div className="flex gap-2 ml-auto">
                          <button
                            onClick={() => handleEditSave(task.id)}
                            className="px-4 py-1.5 bg-lavender-500 hover:bg-lavender-400 text-white text-sm font-medium rounded-lg transition-all cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-lg transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* View mode */
                    <div className="flex items-center gap-3">
                      {/* Completion checkbox */}
                      <button
                        onClick={() => !task.is_completed && handleComplete(task.id)}
                        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                          task.is_completed
                            ? "bg-emerald-500 border-emerald-500"
                            : "border-gray-300 hover:border-lavender-400"
                        }`}
                      >
                        {task.is_completed && (
                          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>

                      {/* Task content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2.5">
                          <h3
                            className={`font-medium text-sm ${
                              task.is_completed
                                ? "line-through text-gray-400"
                                : "text-gray-900"
                            }`}
                          >
                            {task.title}
                          </h3>
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              PRIORITY_BADGE[task.priority] || "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${PRIORITY_DOT[task.priority] || "bg-gray-400"}`}></span>
                            {task.priority}
                          </span>
                        </div>
                        {task.due_date && (
                          <div className="flex items-center gap-1 mt-1">
                            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span
                              className={`text-xs ${
                                isOverdue(task.due_date) && !task.is_completed
                                  ? "text-red-500 font-semibold"
                                  : "text-gray-400"
                              }`}
                            >
                              {formatDate(task.due_date)}
                              {isOverdue(task.due_date) && !task.is_completed && (
                                <span className="ml-1 text-red-400">(overdue)</span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => startEdit(task)}
                          className="p-1.5 text-gray-400 hover:text-lavender-500 hover:bg-lavender-50 rounded-lg transition-all cursor-pointer"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
