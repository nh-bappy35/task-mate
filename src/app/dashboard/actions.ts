"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type ActionResult,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/tasks";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parsePriority(raw: FormDataEntryValue | null): TaskPriority | null {
  const value = String(raw ?? "medium").trim().toLowerCase();
  return TASK_PRIORITIES.includes(value as TaskPriority)
    ? (value as TaskPriority)
    : null;
}

function parseStatus(raw: FormDataEntryValue | null): TaskStatus | null {
  const value = String(raw ?? "todo").trim().toLowerCase();
  return TASK_STATUSES.includes(value as TaskStatus)
    ? (value as TaskStatus)
    : null;
}

function parseTaskFields(formData: FormData):
  | {
      ok: true;
      values: {
        title: string;
        course_code: string | null;
        due_date: string | null;
        priority: TaskPriority;
        status: TaskStatus;
      };
    }
  | { ok: false; error: string } {
  const title = String(formData.get("title") ?? "").trim();
  const rawCourseCode = String(formData.get("course_code") ?? "").trim();
  const rawDueDate = String(formData.get("due_date") ?? "").trim();
  const priority = parsePriority(formData.get("priority"));
  const status = parseStatus(formData.get("status"));

  if (!title) {
    return { ok: false, error: "Task title is required." };
  }
  if (title.length > 200) {
    return { ok: false, error: "Task title must be 200 characters or fewer." };
  }
  if (rawCourseCode.length > 30) {
    return { ok: false, error: "Course code must be 30 characters or fewer." };
  }
  if (rawDueDate && !DATE_PATTERN.test(rawDueDate)) {
    return { ok: false, error: "Please enter a valid due date." };
  }
  if (!priority) {
    return { ok: false, error: "Please select a valid priority." };
  }
  if (!status) {
    return { ok: false, error: "Please select a valid status." };
  }

  return {
    ok: true,
    values: {
      title,
      course_code: rawCourseCode ? rawCourseCode.toUpperCase() : null,
      due_date: rawDueDate || null,
      priority,
      status,
    },
  };
}

export async function getTasks(): Promise<{ tasks: Task[]; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { tasks: [], error: "You must be signed in to view tasks." };
  }

  const { data, error } = await supabase
    .from("tasks")
    .select(
      "id, user_id, title, course_code, due_date, priority, status, created_at"
    )
    .eq("user_id", user.id)
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    return { tasks: [], error: error.message };
  }

  return { tasks: (data ?? []) as Task[] };
}

export async function createTask(
  formData: FormData
): Promise<ActionResult<Task>> {
  const parsed = parseTaskFields(formData);
  if (!parsed.ok) {
    return parsed;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      title: parsed.values.title,
      course_code: parsed.values.course_code,
      due_date: parsed.values.due_date,
      priority: parsed.values.priority,
      status: parsed.values.status,
    })
    .select(
      "id, user_id, title, course_code, due_date, priority, status, created_at"
    )
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { ok: true, data: data as Task, message: "Assignment added." };
}

export async function updateTask(
  taskId: string,
  formData: FormData
): Promise<ActionResult<Task>> {
  if (!taskId) {
    return { ok: false, error: "Missing task identifier." };
  }

  const parsed = parseTaskFields(formData);
  if (!parsed.ok) {
    return parsed;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({
      title: parsed.values.title,
      course_code: parsed.values.course_code,
      due_date: parsed.values.due_date,
      priority: parsed.values.priority,
      status: parsed.values.status,
    })
    .eq("id", taskId)
    .eq("user_id", user.id)
    .select(
      "id, user_id, title, course_code, due_date, priority, status, created_at"
    )
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { ok: true, data: data as Task, message: "Assignment updated." };
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<ActionResult<Task>> {
  if (!taskId) {
    return { ok: false, error: "Missing task identifier." };
  }

  if (!TASK_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status value." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", taskId)
    .eq("user_id", user.id)
    .select(
      "id, user_id, title, course_code, due_date, priority, status, created_at"
    )
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { ok: true, data: data as Task };
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  if (!taskId) {
    return { ok: false, error: "Missing task identifier." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { ok: true, message: "Assignment deleted." };
}
