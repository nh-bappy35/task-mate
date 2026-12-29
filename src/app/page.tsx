import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
    title: "Calculus III — Problem Set 4",
    course: "MATH 241",
    due: "Tomorrow, 11:59 PM",
    done: false,
  },
  {
    id: 2,
    title: "Draft literature review outline",
    course: "ENGL 202",
    due: "Thu, 5:00 PM",
    done: false,
  },
  {
    id: 3,
    title: "Lab report submission",
    course: "CHEM 110",
    due: "Completed",
    done: true,
  },
];

const features = [
  {
    icon: CalendarClock,
    title: "Clear deadlines",
    description: "See every upcoming assignment and due date in one calm list.",
  },
  {
    icon: BookOpen,
    title: "Organized by course",
    description: "Group coursework, readings, and labs neatly under each class.",
  },
  {
    icon: CheckCircle2,
    title: "Daily focus",
    description: "Check off what matters today without distracting clutter.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CheckCircle2 className="size-4" />
            </span>
            <span>Task Mate</span>
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            Student Workspace
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-16 sm:py-24">
        <section className="mx-auto flex max-w-xl flex-col items-center text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Task Mate
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A minimal task and assignment workspace built to help students track
            coursework, meet deadlines, and stay focused.
          </p>
        </section>

        <section className="mx-auto mt-10 w-full max-w-xl">
          <Card>
            <CardHeader className="border-b border-border/60 pb-3">
              <CardTitle>This Week</CardTitle>
              <CardDescription>
                Preview of your assignment queue
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder="Add an assignment (coming soon)..."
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
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {task.done ? (
                        <CheckCircle2 className="size-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={
                          task.done
                            ? "truncate text-muted-foreground line-through"
                            : "truncate font-medium"
                        }
                      >
                        {task.title}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                      <span className="hidden rounded-md bg-muted px-2 py-0.5 font-medium text-foreground sm:inline-block">
                        {task.course}
                      </span>
                      <span>{task.due}</span>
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
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-center px-6 text-xs text-muted-foreground">
          Task Mate — Stay on top of every semester.
        </div>
      </footer>
    </div>
  );
}
