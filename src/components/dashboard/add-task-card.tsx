"use client";

import { useRef, useState, useTransition } from "react";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import { createTask } from "@/app/dashboard/actions";
import type { Task } from "@/lib/tasks";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AddTaskCardProps = {
  onTaskCreated: (task: Task, message: string) => void;
};

const selectClassName =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30";

export function AddTaskCard({ onTaskCreated }: AddTaskCardProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(null);

    startTransition(async () => {
      const result = await createTask(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      formRef.current?.reset();
      if (result.data) {
        onTaskCreated(result.data, result.message ?? "Assignment added.");
      }
    });
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Add Assignment</CardTitle>
        <CardDescription>
          Quickly add a new task, course code, due date, and priority.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="status" value="todo" />

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,0.85fr)_auto] lg:items-end">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="add-title">Title</Label>
              <Input
                id="add-title"
                name="title"
                type="text"
                placeholder="e.g., Submit REST API lab report"
                required
                maxLength={200}
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="add-course">Course Code</Label>
              <Input
                id="add-course"
                name="course_code"
                type="text"
                placeholder="CSE-3292"
                maxLength={30}
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="add-due-date">Due Date</Label>
              <Input
                id="add-due-date"
                name="due_date"
                type="date"
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="add-priority">Priority</Label>
              <select
                id="add-priority"
                name="priority"
                defaultValue="medium"
                disabled={isPending}
                className={selectClassName}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full sm:col-span-2 lg:col-span-1 lg:w-auto"
            >
              {isPending ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    data-icon="inline-start"
                  />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="size-4" data-icon="inline-start" />
                  Add Task
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
