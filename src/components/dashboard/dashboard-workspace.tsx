"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ArrowUpDown,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock3,
  Layers,
  List,
  Search,
  X,
} from "lucide-react";
import {
  PRIORITY_ORDER,
  toDateInputValue,
  type Task,
  type TaskFilter,
  type TaskSort,
} from "@/lib/tasks";
import { AddTaskCard } from "@/components/dashboard/add-task-card";
import { EditTaskDialog } from "@/components/dashboard/edit-task-dialog";
import { TaskCalendar } from "@/components/dashboard/task-calendar";
import { TaskRow } from "@/components/dashboard/task-row";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

type DashboardWorkspaceProps = {
  initialTasks: Task[];
  initialError?: string;
};

type ViewMode = "list" | "calendar";

type BannerState = {
  type: "success" | "error";
  text: string;
} | null;

const subscribeNoop = () => () => {};
const getServerTodaySnapshot = () => null;

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function compareByDueDate(a: Task, b: Task): number {
  const aDate = toDateInputValue(a.due_date);
  const bDate = toDateInputValue(b.due_date);

  if (aDate && bDate) {
    if (aDate !== bDate) return aDate < bDate ? -1 : 1;
  } else if (aDate && !bDate) {
    return -1;
  } else if (!aDate && bDate) {
    return 1;
  }

  return b.created_at.localeCompare(a.created_at);
}

export function DashboardWorkspace({
  initialTasks,
  initialError,
}: DashboardWorkspaceProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskFilter>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<TaskSort>("due_date");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [banner, setBanner] = useState<BannerState>(
    initialError ? { type: "error", text: initialError } : null
  );
  // Compute today's date strictly on the client so Next.js 16 never flags Date() during prerendering.
  const todayIso = useSyncExternalStore(
    subscribeNoop,
    getLocalTodayIso,
    getServerTodaySnapshot
  );

  useEffect(() => {
    if (!banner || banner.type !== "success") return;
    const timer = setTimeout(() => setBanner(null), 3500);
    return () => clearTimeout(timer);
  }, [banner]);

  const counts = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let completed = 0;
    for (const task of tasks) {
      if (task.status === "todo") todo += 1;
      else if (task.status === "in_progress") inProgress += 1;
      else if (task.status === "completed") completed += 1;
    }
    return {
      total: tasks.length,
      todo,
      in_progress: inProgress,
      completed,
    };
  }, [tasks]);

  const courseSummaries = useMemo(() => {
    const map = new Map<string, { code: string; total: number; pending: number }>();
    for (const task of tasks) {
      const code = task.course_code?.trim();
      if (!code) continue;
      const existing = map.get(code);
      const isPending = task.status !== "completed";
      if (existing) {
        existing.total += 1;
        if (isPending) existing.pending += 1;
      } else {
        map.set(code, { code, total: 1, pending: isPending ? 1 : 0 });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.code.localeCompare(b.code)
    );
  }, [tasks]);

  const effectiveCourseFilter =
    courseFilter === "all" ||
    courseSummaries.some((c) => c.code === courseFilter)
      ? courseFilter
      : "all";

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter !== "all" && task.status !== statusFilter) {
          return false;
        }
        if (
          effectiveCourseFilter !== "all" &&
          (task.course_code?.trim() ?? "") !== effectiveCourseFilter
        ) {
          return false;
        }
        if (!query) return true;
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesCourse = (task.course_code ?? "")
          .toLowerCase()
          .includes(query);
        return matchesTitle || matchesCourse;
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          const priorityDiff =
            PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          if (priorityDiff !== 0) return priorityDiff;
        }
        return compareByDueDate(a, b);
      });
  }, [tasks, searchQuery, statusFilter, effectiveCourseFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    effectiveCourseFilter !== "all";

  const totalPending = counts.todo + counts.in_progress;

  const stats = [
    {
      label: "Total Tasks",
      value: counts.total,
      icon: Layers,
      iconClass: "text-foreground",
    },
    {
      label: "To Do",
      value: counts.todo,
      icon: Circle,
      iconClass: "text-muted-foreground",
    },
    {
      label: "In Progress",
      value: counts.in_progress,
      icon: Clock3,
      iconClass: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "Completed",
      value: counts.completed,
      icon: CheckCircle2,
      iconClass: "text-emerald-600 dark:text-emerald-400",
    },
  ];

  const filterTabs: { id: TaskFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.total },
    { id: "todo", label: "To Do", count: counts.todo },
    { id: "in_progress", label: "In Progress", count: counts.in_progress },
    { id: "completed", label: "Completed", count: counts.completed },
  ];

  function handleTaskCreated(task: Task, message: string) {
    setTasks((prev) => [task, ...prev]);
    setBanner({ type: "success", text: message });
  }

  function handleTaskUpdated(updated: Task, message?: string) {
    setTasks((prev) =>
      prev.map((task) => (task.id === updated.id ? updated : task))
    );
    if (message) {
      setBanner({ type: "success", text: message });
    }
  }

  function handleTaskDeleted(taskId: string, message: string) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    setBanner({ type: "success", text: message });
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setCourseFilter("all");
  }

  return (
    <div className="space-y-6">
      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm",
            banner.type === "error"
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          )}
        >
          <div className="flex items-center gap-2">
            {banner.type === "error" ? (
              <AlertCircle className="size-4 shrink-0" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Stats Row */}
      <section
        aria-label="Task summary statistics"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
      >
        {stats.map((stat) => (
          <Card key={stat.label} size="sm">
            <CardContent className="flex items-center justify-between gap-2 pt-0.5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
                  {stat.value}
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/70">
                <stat.icon className={cn("size-4", stat.iconClass)} />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Add Assignment Form */}
      <AddTaskCard onTaskCreated={handleTaskCreated} />

      {/* Controls Bar */}
      <section aria-label="Filter and sort assignments" className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter tasks by status"
            className="inline-flex w-full overflow-x-auto rounded-lg bg-muted/60 p-1 lg:w-auto"
          >
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all",
                    active
                      ? "bg-background text-foreground shadow-xs ring-1 ring-border/60"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.25 text-[10px] tabular-nums",
                      active
                        ? "bg-muted text-foreground"
                        : "bg-background/60 text-muted-foreground"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or course..."
                aria-label="Search assignments by title or course code"
                className="pl-8 pr-8"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {viewMode === "list" && (
              <div className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                <select
                  aria-label="Sort assignments"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as TaskSort)}
                  className="h-8 w-full rounded-lg border border-input bg-transparent pr-3 pl-8 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-40 dark:bg-input/30"
                >
                  <option value="due_date">Sort: Due Date</option>
                  <option value="priority">Sort: Priority</option>
                </select>
              </div>
            )}

            {/* List / Calendar View Toggle */}
            <div
              role="group"
              aria-label="Switch view mode"
              className="inline-flex shrink-0 rounded-lg bg-muted/60 p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-all sm:flex-none",
                  viewMode === "list"
                    ? "bg-background text-foreground shadow-xs ring-1 ring-border/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="size-3.5" />
                <span>List View</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "calendar"}
                onClick={() => setViewMode("calendar")}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-all sm:flex-none",
                  viewMode === "calendar"
                    ? "bg-background text-foreground shadow-xs ring-1 ring-border/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <CalendarDays className="size-3.5" />
                <span>Calendar View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Course / Subject Filter & Overview Strip */}
        {courseSummaries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/25 px-3 py-2.5">
            <span className="inline-flex shrink-0 items-center gap-1.5 pr-1 text-xs font-medium text-muted-foreground">
              <BookOpen className="size-3.5" />
              <span>Courses</span>
            </span>

            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                type="button"
                aria-pressed={effectiveCourseFilter === "all"}
                onClick={() => setCourseFilter("all")}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                  effectiveCourseFilter === "all"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <span>All Courses</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] tabular-nums",
                    effectiveCourseFilter === "all"
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {totalPending} pending
                </span>
              </button>

              {courseSummaries.map((course) => {
                const active = effectiveCourseFilter === course.code;
                return (
                  <button
                    key={course.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setCourseFilter(active ? "all" : course.code)
                    }
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-foreground/30 hover:bg-muted/50"
                    )}
                  >
                    <span className="font-mono text-[11px]">{course.code}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] tabular-nums",
                        active
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : course.pending === 0
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : "bg-muted text-muted-foreground"
                      )}
                    >
                      {course.pending === 0
                        ? "done"
                        : `${course.pending} pending`}
                    </span>
                  </button>
                );
              })}
            </div>

            {effectiveCourseFilter !== "all" && (
              <button
                type="button"
                onClick={() => setCourseFilter("all")}
                className="shrink-0 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </section>

      {/* Task List or Calendar View */}
      <section aria-label="Assignments view">
        {viewMode === "calendar" ? (
          <div className="space-y-4">
            {hasActiveFilters && filteredTasks.length === 0 && (
              <div className="flex flex-col items-start justify-between gap-2 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-2.5 text-sm sm:flex-row sm:items-center">
                <span className="text-muted-foreground">
                  No assignments match your current filters.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={clearFilters}
                >
                  Clear Filters
                </Button>
              </div>
            )}
            <TaskCalendar
              tasks={filteredTasks}
              todayIso={todayIso}
              onSelectTask={(selected) => setEditingTask(selected)}
            />
          </div>
        ) : filteredTasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <ClipboardList className="size-5" />
              </span>
              <h2 className="text-base font-medium">
                {tasks.length === 0
                  ? "No assignments yet"
                  : "No matching assignments"}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {tasks.length === 0
                  ? "Add your first assignment above to start tracking deadlines and coursework."
                  : "Try adjusting your search query, course filter, or status filter."}
              </p>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-2.5">
            {filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                todayIso={todayIso}
                onEdit={(selected) => setEditingTask(selected)}
                onStatusUpdated={(updated) => handleTaskUpdated(updated)}
                onDeleted={handleTaskDeleted}
                onError={(error) => setBanner({ type: "error", text: error })}
              />
            ))}
          </ul>
        )}
      </section>

      <EditTaskDialog
        task={editingTask}
        onOpenChange={(open) => {
          if (!open) setEditingTask(null);
        }}
        onTaskUpdated={(updated, message) =>
          handleTaskUpdated(updated, message)
        }
      />
    </div>
  );
}
