export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskSort = "due_date" | "priority";
export type TaskFilter = "all" | TaskStatus;

export interface Task {
  id: string;
  user_id: string;
  title: string;
  course_code: string | null;
  due_date: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  created_at: string;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };

export const TASK_PRIORITIES: readonly TaskPriority[] = [
  "low",
  "medium",
  "high",
] as const;

export const TASK_STATUSES: readonly TaskStatus[] = [
  "todo",
  "in_progress",
  "completed",
] as const;

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
};

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const PRIORITY_BADGE_CLASSES: Record<TaskPriority, string> = {
  high: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300",
  medium:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300",
  low: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300",
};

export const STATUS_BADGE_CLASSES: Record<TaskStatus, string> = {
  todo: "border-border bg-muted/60 text-muted-foreground",
  in_progress:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300",
  completed:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300",
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Extracts a YYYY-MM-DD string from either a Postgres `date` or `timestamptz` value
 * without invoking Date.now() or timezone conversions.
 */
export function toDateInputValue(dueDate: string | null): string {
  if (!dueDate) return "";
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(dueDate);
  return match ? match[1] : "";
}

/**
 * Deterministic date formatter safe for Server Components and SSR prerenders.
 */
export function formatDueDate(dueDate: string | null): string | null {
  const iso = toDateInputValue(dueDate);
  if (!iso) return null;
  const [yearStr, monthStr, dayStr] = iso.split("-");
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (
    !yearStr ||
    Number.isNaN(monthIndex) ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    Number.isNaN(day)
  ) {
    return iso;
  }
  return `${MONTH_NAMES[monthIndex]} ${day}, ${yearStr}`;
}

export type DueState = "overdue" | "today" | "upcoming" | "none";

/**
 * Compares a task's due date against a client-supplied YYYY-MM-DD `todayIso`.
 */
export function getDueState(
  dueDate: string | null,
  status: TaskStatus,
  todayIso: string | null
): DueState {
  if (!todayIso || status === "completed") return "none";
  const iso = toDateInputValue(dueDate);
  if (!iso) return "none";
  if (iso < todayIso) return "overdue";
  if (iso === todayIso) return "today";
  return "upcoming";
}
