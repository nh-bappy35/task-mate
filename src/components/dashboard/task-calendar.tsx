"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
} from "lucide-react";
import {
  PRIORITY_BADGE_CLASSES,
  PRIORITY_LABELS,
  formatDueDate,
  getDueState,
  toDateInputValue,
  type Task,
  type TaskPriority,
} from "@/lib/tasks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "cn";

type TaskCalendarProps = {
  tasks: Task[];
  todayIso: string | null;
  onSelectTask: (task: Task) => void;
};

type YearMonth = {
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
};

type CalendarCell = {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
};

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const PRIORITY_DOT_CLASSES: Record<TaskPriority, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-500",
  low: "bg-emerald-500",
};

const PRIORITY_CHIP_CLASSES: Record<TaskPriority, string> = {
  high: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-950/80",
  medium:
    "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-950/80",
  low: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-950/80",
};

function parseYearMonth(iso: string | null): YearMonth | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
  };
}

function toIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, "0");
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shiftMonth({ year, month }: YearMonth, delta: number): YearMonth {
  const total = year * 12 + month + delta;
  return {
    year: Math.floor(total / 12),
    month: ((total % 12) + 12) % 12,
  };
}

function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstDayOfWeek = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const prevMonth = shiftMonth({ year, month }, -1);
  const daysInPrevMonth = new Date(
    Date.UTC(prevMonth.year, prevMonth.month + 1, 0)
  ).getUTCDate();
  const nextMonth = shiftMonth({ year, month }, 1);

  const cells: CalendarCell[] = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i -= 1) {
    const day = daysInPrevMonth - i;
    cells.push({
      iso: toIsoDate(prevMonth.year, prevMonth.month, day),
      day,
      inCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      iso: toIsoDate(year, month, day),
      day,
      inCurrentMonth: true,
    });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= remaining; day += 1) {
    cells.push({
      iso: toIsoDate(nextMonth.year, nextMonth.month, day),
      day,
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function TaskCalendar({
  tasks,
  todayIso,
  onSelectTask,
}: TaskCalendarProps) {
  const [manualView, setManualView] = useState<YearMonth | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const defaultView = useMemo<YearMonth>(() => {
    const fromToday = parseYearMonth(todayIso);
    if (fromToday) return fromToday;

    const firstDue = tasks
      .map((t) => parseYearMonth(t.due_date))
      .find((ym): ym is YearMonth => ym !== null);
    if (firstDue) return firstDue;

    return { year: 2026, month: 11 };
  }, [todayIso, tasks]);

  const activeView = manualView ?? defaultView;
  const cells = useMemo(
    () => buildMonthGrid(activeView.year, activeView.month),
    [activeView.year, activeView.month]
  );

  const { tasksByDate, undatedTasks } = useMemo(() => {
    const map = new Map<string, Task[]>();
    const undated: Task[] = [];

    for (const task of tasks) {
      const iso = toDateInputValue(task.due_date);
      if (!iso) {
        undated.push(task);
        continue;
      }
      const list = map.get(iso);
      if (list) list.push(task);
      else map.set(iso, [task]);
    }

    return { tasksByDate: map, undatedTasks: undated };
  }, [tasks]);

  const selectedDayTasks = selectedDate
    ? (tasksByDate.get(selectedDate) ?? [])
    : [];

  const monthTaskCount = useMemo(() => {
    let count = 0;
    for (const cell of cells) {
      if (!cell.inCurrentMonth) continue;
      count += tasksByDate.get(cell.iso)?.length ?? 0;
    }
    return count;
  }, [cells, tasksByDate]);

  function handlePrevMonth() {
    setManualView(shiftMonth(activeView, -1));
  }

  function handleNextMonth() {
    setManualView(shiftMonth(activeView, 1));
  }

  function handleToday() {
    const todayYm = parseYearMonth(todayIso);
    if (todayYm) {
      setManualView(todayYm);
      setSelectedDate(todayIso);
    } else {
      setManualView(null);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 pt-1">
          {/* Calendar Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                {MONTH_LABELS[activeView.month]} {activeView.year}
              </h2>
              <Badge variant="secondary" className="text-xs tabular-nums">
                {monthTaskCount} due
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <div className="hidden items-center gap-3 pr-2 text-[11px] text-muted-foreground md:flex">
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-rose-500" />
                  High
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-amber-500" />
                  Medium
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  Low
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleToday}
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 overflow-hidden rounded-lg border border-border/80 bg-border/60 gap-px">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="bg-muted/60 px-1 py-2 text-center text-[11px] font-medium text-muted-foreground sm:px-2 sm:text-xs"
              >
                {day}
              </div>
            ))}

            {/* Month Cells */}
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.iso) ?? [];
              const isToday = todayIso !== null && cell.iso === todayIso;
              const isSelected = selectedDate === cell.iso;
              const visibleTasks = dayTasks.slice(0, 2);
              const overflowCount = dayTasks.length - visibleTasks.length;

              return (
                <div
                  key={cell.iso}
                  onClick={() =>
                    setSelectedDate(isSelected ? null : cell.iso)
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedDate(isSelected ? null : cell.iso);
                    }
                  }}
                  aria-label={`${formatDueDate(cell.iso) ?? cell.iso}, ${dayTasks.length} assignment${dayTasks.length === 1 ? "" : "s"}`}
                  className={cn(
                    "group flex min-h-16 cursor-pointer flex-col gap-1 bg-card p-1 text-left transition-colors sm:min-h-24 sm:p-1.5",
                    !cell.inCurrentMonth && "bg-muted/25 text-muted-foreground",
                    isSelected && "bg-accent/50 ring-1 ring-inset ring-ring",
                    !isSelected && "hover:bg-muted/40"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex size-5 items-center justify-center rounded-full text-[11px] font-medium tabular-nums sm:size-6 sm:text-xs",
                        isToday && "bg-primary text-primary-foreground",
                        !isToday &&
                          !cell.inCurrentMonth &&
                          "text-muted-foreground/70"
                      )}
                    >
                      {cell.day}
                    </span>

                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-medium text-muted-foreground tabular-nums sm:hidden">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Mobile: compact priority dots */}
                  {dayTasks.length > 0 && (
                    <div className="mt-0.5 flex flex-wrap items-center gap-1 sm:hidden">
                      {dayTasks.slice(0, 4).map((task) => (
                        <span
                          key={task.id}
                          className={cn(
                            "size-1.5 rounded-full",
                            task.status === "completed"
                              ? "bg-muted-foreground/40"
                              : PRIORITY_DOT_CLASSES[task.priority]
                          )}
                        />
                      ))}
                      {dayTasks.length > 4 && (
                        <span className="text-[9px] text-muted-foreground">
                          +{dayTasks.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Desktop: color-coded priority chips */}
                  <div className="hidden flex-col gap-1 sm:flex">
                    {visibleTasks.map((task) => {
                      const isCompleted = task.status === "completed";
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTask(task);
                          }}
                          title={`${task.title}${task.course_code ? ` (${task.course_code})` : ""} — ${PRIORITY_LABELS[task.priority]} priority`}
                          className={cn(
                            "flex w-full items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-left text-[11px] leading-tight font-medium transition-colors",
                            isCompleted
                              ? "border-border bg-muted/60 text-muted-foreground line-through hover:bg-muted"
                              : PRIORITY_CHIP_CLASSES[task.priority]
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              isCompleted
                                ? "bg-muted-foreground/50"
                                : PRIORITY_DOT_CLASSES[task.priority]
                            )}
                          />
                          <span className="truncate">{task.title}</span>
                        </button>
                      );
                    })}

                    {overflowCount > 0 && (
                      <span className="px-1 text-[10px] font-medium text-muted-foreground">
                        +{overflowCount} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Day Detail Panel */}
      {selectedDate && (
        <Card size="sm">
          <CardContent className="space-y-2.5 pt-0.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <CalendarIcon className="size-4 text-muted-foreground" />
                <span>{formatDueDate(selectedDate) ?? selectedDate}</span>
                <Badge variant="secondary" className="text-[11px] tabular-nums">
                  {selectedDayTasks.length}{" "}
                  {selectedDayTasks.length === 1 ? "task" : "tasks"}
                </Badge>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setSelectedDate(null)}
              >
                Close
              </Button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No assignments due on this date.
              </p>
            ) : (
              <ul className="divide-y divide-border/60">
                {selectedDayTasks.map((task) => {
                  const isCompleted = task.status === "completed";
                  const dueState = getDueState(
                    task.due_date,
                    task.status,
                    todayIso
                  );
                  return (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-2 text-sm"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left transition-opacity hover:opacity-80"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : dueState === "overdue" ? (
                          <AlertCircle className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        ) : task.status === "in_progress" ? (
                          <Clock3 className="size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <span
                            className={cn(
                              "size-2.5 shrink-0 rounded-full",
                              PRIORITY_DOT_CLASSES[task.priority]
                            )}
                          />
                        )}
                        <span
                          className={cn(
                            "truncate font-medium",
                            isCompleted && "text-muted-foreground line-through"
                          )}
                        >
                          {task.title}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {task.course_code && (
                          <Badge
                            variant="outline"
                            className="hidden font-mono text-[10px] sm:inline-flex"
                          >
                            {task.course_code}
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className={cn(
                            "border text-[10px]",
                            PRIORITY_BADGE_CLASSES[task.priority]
                          )}
                        >
                          {PRIORITY_LABELS[task.priority]}
                        </Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => onSelectTask(task)}
                          aria-label={`Edit "${task.title}"`}
                        >
                          <Pencil className="size-3" />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {/* Undated Tasks Strip */}
      {undatedTasks.length > 0 && (
        <Card size="sm">
          <CardContent className="space-y-2 pt-0.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>No due date</span>
              <Badge variant="secondary" className="text-[10px] tabular-nums">
                {undatedTasks.length}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {undatedTasks.map((task) => {
                const isCompleted = task.status === "completed";
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className={cn(
                      "inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors",
                      isCompleted
                        ? "border-border bg-muted/60 text-muted-foreground line-through hover:bg-muted"
                        : PRIORITY_CHIP_CLASSES[task.priority]
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        isCompleted
                          ? "bg-muted-foreground/50"
                          : PRIORITY_DOT_CLASSES[task.priority]
                      )}
                    />
                    <span className="truncate">{task.title}</span>
                    {task.course_code && (
                      <span className="font-mono text-[10px] opacity-75">
                        {task.course_code}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
