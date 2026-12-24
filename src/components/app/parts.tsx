"use client";
import clsx from "clsx";
import { MessageSquare, CalendarDays, CheckCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ago, dueLabel, shortDate, toISO, today } from "@/lib/date";
import { useStore } from "@/lib/store";
import type { Activity, Task } from "@/lib/types";
import { PriorityMark, StatusIcon } from "../marks";
import { Avatar } from "../ui";
import { useOpenTask } from "./hooks";

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div><h1 className="heading text-[28px] sm:text-[32px]">{title}</h1>{sub && <p className="mt-1.5 text-[15px] text-muted">{sub}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("panel p-5 sm:p-6", className)}>
      {title && <div className="mb-4 flex items-center justify-between gap-4"><h2 className="heading text-lg">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}
export function Due({ task }: { task: Pick<Task, "due" | "status" | "completedAt"> }) {
  if (task.status === "done" && task.completedAt) return <span className="inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap text-muted"><CheckCheck size={14} aria-hidden />{shortDate(toISO(new Date(task.completedAt)))}<span className="sr-only"> finished</span></span>;
  if (!task.due) return <span className="text-[13px] text-muted">No date</span>;
  const late = task.status !== "done" && task.due < today();
  return <span className={clsx("inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap", late ? "font-semibold text-danger" : "text-muted")}><CalendarDays size={14} aria-hidden />{dueLabel(task.due)}</span>;
}

/** Compact task line used on the overview, project pages and profiles. */
export function TaskLine({ task, showProject = true }: { task: Task; showProject?: boolean }) {
  const open = useOpenTask();
  const { members, projects } = useStore();
  const p = projects.find((x) => x.id === task.projectId);
  return (
    <button type="button" onClick={() => open(task.id)} className="flex min-h-12 w-full items-center gap-3 rounded-[9px] px-2 py-2 text-left transition-colors hover:bg-sunken">
      <StatusIcon status={task.status} />
      <span className="min-w-0 flex-1"><span className={clsx("line-clamp-2 text-sm font-medium sm:line-clamp-1", task.status === "done" && "text-muted")}>{task.title}</span>
        {showProject && p && <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted"><i className="h-1 w-3 rounded-full" style={{ background: `var(--${p.color})` }} />{p.name}</span>}</span>
      {task.comments.length > 0 && <span className="flex items-center gap-1 text-[13px] text-muted max-sm:hidden"><MessageSquare size={14} aria-hidden />{task.comments.length}<span className="sr-only"> comments</span></span>}
      <PriorityMark priority={task.priority} /><span className="max-sm:hidden"><Due task={task} /></span>
      <Avatar member={members.find((m) => m.id === task.assigneeId)} size={24} />
    </button>
  );
}

export function ActivityItem({ a }: { a: Activity }) {
  const m = useStore((s) => s.members.find((x) => x.id === a.actorId));
  return (
    <div className="flex gap-3"><Avatar member={m} size={30} />
      <p className="min-w-0 text-sm text-muted"><b className="font-semibold text-ink">{m?.name.split(" ")[0] ?? "Someone"}</b> {a.text} <Link href={a.href} className="font-medium text-ink hover:underline">{a.target}</Link><span className="mt-0.5 block text-[13px]">{ago(a.at)}</span></p></div>
  );
}
