"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  Clock3,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import { deleteTask, updateTaskStatus } from "@/app/dashboard/actions";
import {
  PRIORITY_BADGE_CLASSES,
  PRIORITY_LABELS,
  formatDueDate,
  getDueState,
  type Task,
  type TaskStatus,
} from "@/lib/tasks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

type TaskRowProps = {
  task: Task;
  todayIso: string | null;
  onEdit: (task: Task) => void;
  onStatusUpdated: (task: Task) => void;
  onDeleted: (taskId: string, message: string) => void;
  onError: (error: string) => void;
};

export function TaskRow({
  task,
  todayIso,
  onEdit,
  onStatusUpdated,
  onDeleted,
  onError,
}: TaskRowProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isUpdatingStatus, startStatusTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const isCompleted = task.status === "completed";
  const isBusy = isUpdatingStatus || isDeleting;
  const formattedDue = formatDueDate(task.due_date);
  const dueState = getDueState(task.due_date, task.status, todayIso);

  function changeStatus(nextStatus: TaskStatus) {
    if (nextStatus === task.status || isBusy) return;

    startStatusTransition(async () => {
      const result = await updateTaskStatus(task.id, nextStatus);
      if (!result.ok) {
        onError(result.error);
        return;
      }
      if (result.data) {
        onStatusUpdated(result.data);
      }
    });
  }

  function handleDelete() {
    if (isBusy) return;

    startDeleteTransition(async () => {
      const result = await deleteTask(task.id);
      if (!result.ok) {
        setConfirmingDelete(false);
        onError(result.error);
        return;
      }
      onDeleted(task.id, result.message ?? "Assignment deleted.");
    });
  }

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
        isCompleted && "bg-muted/30",
        isDeleting && "opacity-60"
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => changeStatus(isCompleted ? "todo" : "completed")}
          disabled={isBusy}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as to do`
              : `Mark "${task.title}" as completed`
          }
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {isUpdatingStatus ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isCompleted ? (
            <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" />
          ) : task.status === "in_progress" ? (
            <Clock3 className="size-4 text-blue-600 dark:text-blue-400" />
          ) : (
            <Circle className="size-4" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <p
            className={cn(
              "text-sm leading-snug font-medium break-words",
              isCompleted && "text-muted-foreground line-through"
            )}
          >
            {task.title}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {task.course_code && (
              <Badge variant="outline" className="font-mono text-[11px]">
                {task.course_code}
              </Badge>
            )}

            <Badge
              variant="outline"
              className={cn(
                "border text-[11px]",
                PRIORITY_BADGE_CLASSES[task.priority]
              )}
            >
              {PRIORITY_LABELS[task.priority]}
            </Badge>

            {formattedDue && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs",
                  dueState === "overdue"
                    ? "font-medium text-rose-600 dark:text-rose-400"
                    : dueState === "today"
                      ? "font-medium text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground"
                )}
              >
                {dueState === "overdue" ? (
                  <AlertCircle className="size-3.5 shrink-0" />
                ) : (
                  <Calendar className="size-3.5 shrink-0" />
                )}
                <span>
                  {dueState === "overdue"
                    ? `Overdue · ${formattedDue}`
                    : dueState === "today"
                      ? `Due today · ${formattedDue}`
                      : formattedDue}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-8 sm:shrink-0 sm:pl-0">
        <select
          aria-label={`Change status for "${task.title}"`}
          value={task.status}
          onChange={(e) => changeStatus(e.target.value as TaskStatus)}
          disabled={isBusy}
          className="h-7 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        {!confirmingDelete ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(task)}
              disabled={isBusy}
              aria-label={`Edit "${task.title}"`}
            >
              <Pencil className="size-3.5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setConfirmingDelete(true)}
              disabled={isBusy}
              aria-label={`Delete "${task.title}"`}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="destructive"
              size="xs"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting && (
                <Loader2
                  className="size-3 animate-spin"
                  data-icon="inline-start"
                />
              )}
              {isDeleting ? "Deleting..." : "Confirm"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setConfirmingDelete(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </li>
  );
}
