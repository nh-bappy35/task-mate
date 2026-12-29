import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock3,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const sampleTasks = [
  {
    id: 1,
    title: "Deploy Task Mate final submission",
    course: "CSE-3292",
    priority: "High",
    priorityClass:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300",
    due: "Tomorrow",
    status: "in_progress" as const,
  },
  {
    id: 2,
    title: "Calculus III — Problem Set 4",
    course: "MATH 241",
    priority: "Medium",
    priorityClass:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300",
    due: "Thu, 5:00 PM",
    status: "todo" as const,
  },
  {
    id: 3,
    title: "Lab report submission",
    course: "CHEM 110",
    priority: "Low",
    priorityClass:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300",
    due: "Completed",
    status: "completed" as const,
  },
];

const features = [
  {
    icon: CalendarClock,
    title: "Clear deadlines",
    description:
      "Track due dates in one calm list with instant overdue highlights.",
  },
  {
    icon: BookOpen,
    title: "Organized by course",
    description:
      "Tag assignments by course code and search or sort in seconds.",
  },
  {
    icon: CheckCircle2,
    title: "Focused progress",
    description:
      "Move tasks from To Do to In Progress to Completed without clutter.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CheckCircle2 className="size-4" />
            </span>
            <span>Task Mate</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-14 sm:px-6 sm:py-20">
        <section className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Badge variant="outline" className="mb-4 text-xs font-medium">
            Built for students
          </Badge>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Stay on top of every assignment with Task Mate
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A minimal SaaS workspace to organize coursework, prioritize
            deadlines, and keep every semester moving calmly forward.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              Get Started
              <ArrowRight className="size-4" data-icon="inline-end" />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Sign In
            </Link>
          </div>
        </section>

        <section className="mx-auto mt-12 w-full max-w-2xl">
          <Card>
            <CardHeader className="border-b border-border/60 pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>This Week</CardTitle>
                  <CardDescription>
                    A clean view of your upcoming coursework
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-xs tabular-nums">
                  3 tasks
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder="Add an assignment..."
                  disabled
                  aria-label="Preview task input"
                />
                <Button disabled size="default">
                  <Plus className="size-4" data-icon="inline-start" />
                  Add
                </Button>
              </div>

              <ul className="divide-y divide-border/60">
                {sampleTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {task.status === "completed" ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : task.status === "in_progress" ? (
                        <Clock3 className="size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={
                          task.status === "completed"
                            ? "truncate text-muted-foreground line-through"
                            : "truncate font-medium"
                        }
                      >
                        {task.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 pl-6.5 text-xs text-muted-foreground sm:pl-0">
                      <Badge
                        variant="outline"
                        className="font-mono text-[11px]"
                      >
                        {task.course}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`border text-[11px] ${task.priorityClass}`}
                      >
                        {task.priority}
                      </Badge>
                      <span className="min-w-16 text-right">{task.due}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        <section className="mt-14 grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} size="sm">
              <CardHeader>
                <feature.icon className="mb-1 size-4 text-muted-foreground" />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>

      <footer className="border-t border-border/80">
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-center px-4 text-xs text-muted-foreground sm:px-6">
          Task Mate — Student Task &amp; Assignment Manager.
        </div>
      </footer>
    </div>
  );
}
