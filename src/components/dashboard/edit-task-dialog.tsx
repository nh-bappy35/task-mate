"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { updateTask } from "@/app/dashboard/actions";
import { toDateInputValue, type Task } from "@/lib/tasks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditTaskDialogProps = {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated: (task: Task, message: string) => void;
};

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30";

export function EditTaskDialog({
  task,
  onOpenChange,
  onTaskUpdated,
}: EditTaskDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task) return;

    const formData = new FormData(event.currentTarget);
    setError(null);

    startTransition(async () => {
      const result = await updateTask(task.id, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (result.data) {
        onTaskUpdated(result.data, result.message ?? "Assignment updated.");
      }
      onOpenChange(false);
    });
  }

  return (
    <Dialog
      open={Boolean(task)}
      onOpenChange={(open) => {
        if (!isPending) {
          setError(null);
          onOpenChange(open);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Assignment</DialogTitle>
          <DialogDescription>
            Update the details, priority, due date, or progress status.
          </DialogDescription>
        </DialogHeader>

        {task && (
          <form
            key={task.id}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                name="title"
                type="text"
                defaultValue={task.title}
                required
                maxLength={200}
                disabled={isPending}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-course">Course Code</Label>
                <Input
                  id="edit-course"
                  name="course_code"
                  type="text"
                  defaultValue={task.course_code ?? ""}
                  placeholder="CSE-3292"
                  maxLength={30}
                  disabled={isPending}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-due-date">Due Date</Label>
                <Input
                  id="edit-due-date"
                  name="due_date"
                  type="date"
                  defaultValue={toDateInputValue(task.due_date)}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-priority">Priority</Label>
                <select
                  id="edit-priority"
                  name="priority"
                  defaultValue={task.priority}
                  disabled={isPending}
                  className={selectClassName}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-status">Status</Label>
                <select
                  id="edit-status"
                  name="status"
                  defaultValue={task.status}
                  disabled={isPending}
                  className={selectClassName}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && (
                  <Loader2
                    className="size-4 animate-spin"
                    data-icon="inline-start"
                  />
                )}
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
