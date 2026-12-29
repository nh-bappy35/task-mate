import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, LogOut, Mail } from "lucide-react";
import { signOut } from "@/app/auth/actions";
import { getTasks } from "@/app/dashboard/actions";
import { createClient } from "@/lib/supabase/server";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard — Task Mate",
  description: "Manage your student tasks, coursework, and assignment deadlines.",
};

const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

async function HeaderUserEmail() {
  const user = await getCurrentUser();
  if (!user?.email) return null;

  return (
    <span className="hidden max-w-56 items-center gap-1.5 truncate rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground sm:inline-flex">
      <Mail className="size-3.5 shrink-0" />
      <span className="truncate">{user.email}</span>
    </span>
  );
}

async function DashboardDataLoader() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { tasks, error } = await getTasks();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Assignments
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Track your coursework, priorities, and upcoming deadlines.
          </p>
        </div>
        {user.email && (
          <span className="inline-flex w-fit items-center gap-1.5 text-xs text-muted-foreground sm:hidden">
            <Mail className="size-3.5 shrink-0" />
            <span>{user.email}</span>
          </span>
        )}
      </div>

      <DashboardWorkspace initialTasks={tasks} initialError={error} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-44 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-xl bg-muted/60 ring-1 ring-foreground/5"
          />
        ))}
      </div>

      <div className="h-36 animate-pulse rounded-xl bg-muted/60 ring-1 ring-foreground/5" />

      <div className="space-y-2.5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-18 animate-pulse rounded-xl bg-muted/60 ring-1 ring-foreground/5"
          />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CheckCircle2 className="size-4" />
            </span>
            <span>Task Mate</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Suspense
              fallback={
                <div className="hidden h-6 w-36 animate-pulse rounded-full bg-muted sm:block" />
              }
            >
              <HeaderUserEmail />
            </Suspense>

            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="size-3.5" data-icon="inline-start" />
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardDataLoader />
        </Suspense>
      </main>
    </div>
  );
}
