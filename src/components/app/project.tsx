"use client";
import clsx from "clsx";
import { ArrowLeft, Check, ListPlus, MoreHorizontal, Pencil, Plus, SearchX } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { daysBetween, dueText, shortDate, today } from "@/lib/date";
import { STATUS_NAME, projectProgress, useStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { StatusIcon } from "../marks";
import { Avatar, Button, ButtonLink, EmptyState, Menu, Segmented } from "../ui";
import { ActivityItem, Panel, TaskLine } from "./parts";
import { StarButton, StatusMenu, useProjectActions } from "./projects";

export function ProjectPage() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { projects, tasks, members, activity, toggleMilestone } = useStore();
  const [show, setShow] = useState<"open" | "all">("open");
  const actions = useProjectActions(() => router.push("/app/projects"));
  const p = projects.find((x) => x.id === id);
  if (!p) return <div className="panel"><EmptyState icon={SearchX} title="This project is not here" body="It may have been deleted, or the link comes from another browser." action={<ButtonLink href="/app/projects">All projects</ButtonLink>} /></div>;

  const mine = tasks.filter((t) => t.projectId === p.id).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  const g = projectProgress(p.id, tasks);
  const left = daysBetween(today(), p.due);
  const next = p.milestones.find((m) => !m.done);
  const groups = (["doing", "review", "todo", "done"] as TaskStatus[]).filter((s) => show === "all" || s !== "done").map((s) => [s, mine.filter((t) => t.status === s)] as const).filter(([, l]) => l.length);
  const recent = activity.filter((a) => a.target === p.name || mine.some((t) => t.title === a.target)).slice(0, 5);
  const c = `var(--${p.color})`;

  return (
    <>
      <Link href="/app/projects" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink"><ArrowLeft size={15} aria-hidden />Projects</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl"><h1 className="heading text-[28px] sm:text-[34px]">{p.name}</h1>{p.summary && <p className="mt-2 text-[15px] text-muted">{p.summary}</p>}</div>
        <div className="flex items-center gap-1"><StarButton id={p.id} name={p.name} /><Menu label="More project actions" align="end" className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-sunken" trigger={<MoreHorizontal size={18} aria-hidden />} items={actions(p)} /><Button className="ml-1" onClick={() => useUI.getState().openProjectForm({ id: p.id })}><Pencil size={15} aria-hidden />Edit</Button><Button variant="primary" className="ml-1" onClick={() => useUI.getState().openTaskForm({ projectId: p.id })}><Plus size={16} aria-hidden />Add task</Button></div>
      </div>
      <dl className="mt-5 mb-6 flex flex-wrap items-center gap-x-9 gap-y-3 text-sm">
        <div className="flex items-center gap-2"><dt className="sr-only">Status</dt><dd><StatusMenu project={p} /></dd></div>
        <div className="flex gap-2"><dt className="text-muted">Deadline</dt><dd className="font-medium">{shortDate(p.due)}{p.status !== "done" && <span className={clsx("ml-1.5 font-normal", left < 0 ? "text-danger" : "text-muted")}>{left < 0 ? `${-left} days over` : left === 0 ? "today" : `${left} day${left === 1 ? "" : "s"} left`}</span>}</dd></div>
        <div className="flex gap-2"><dt className="text-muted">Progress</dt><dd className="font-medium">{g.percent}%, {g.done} of {g.total} tasks</dd></div>
      </dl>

      <Panel title="Stops" action={next ? <span className="text-[13px] text-muted">Next: <b className="font-semibold text-ink">{next.name}</b>, {dueText(next.date)}</span> : p.milestones.length ? <span className="text-[13px] text-muted">Every stop reached</span> : undefined}>
        {p.milestones.length === 0 ? <p className="text-sm text-muted">This line has no stops. Edit the project to add some.</p> : (
          <ol className="flex flex-col gap-0 pt-1 md:flex-row">
            {p.milestones.map((m, i) => {
              const late = !m.done && m.date < today();
              return (
                <li key={m.id} className="relative flex flex-1 gap-3 pb-6 last:pb-0 md:flex-col md:pb-0">
                  {i > 0 && <span aria-hidden className="absolute bg-line max-md:top-0 max-md:left-[13px] max-md:hidden md:hidden" />}
                  {i < p.milestones.length - 1 && <span aria-hidden className="absolute max-md:top-7 max-md:bottom-0 max-md:left-[11px] max-md:w-1.5 md:top-[11px] md:right-0 md:left-7 md:h-1.5" style={{ background: p.milestones[i + 1].done ? c : `color-mix(in srgb, ${c} 28%, var(--surface))` }} />}
                  <button type="button" role="checkbox" aria-checked={m.done} aria-label={`${m.name}, ${m.done ? "reached" : "not reached"}`} title={m.done ? "Mark as not reached" : "Mark as reached"} onClick={() => toggleMilestone(p.id, m.id)}
                    className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-[5px] text-white transition-transform hover:scale-110" style={{ borderColor: late ? "var(--danger)" : c, background: m.done ? c : "var(--surface)" }}>{m.done && <Check size={14} strokeWidth={3.5} aria-hidden />}</button>
                  <div className="md:pr-4"><p className="text-sm font-semibold">{m.name}</p><p className={clsx("text-[13px]", late ? "text-danger" : "text-muted")}>{shortDate(m.date)}{late && ", missed"}</p></div>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="Tasks" action={<Segmented id="ptasks" label="Which tasks" value={show} onChange={setShow} options={[{ value: "open", label: "Open" }, { value: "all", label: "All" }]} />}>
          {groups.length === 0 ? <EmptyState icon={ListPlus} title={mine.length ? "All tasks are done" : "No tasks yet"} body={mine.length ? "Switch to All to see finished work, or add what comes next." : "Break the first stop into two or three small tasks."} action={<Button variant="primary" onClick={() => useUI.getState().openTaskForm({ projectId: p.id })}>Add a task</Button>} /> : groups.map(([s, l]) => (
            <section key={s} className="mb-5 last:mb-0"><h3 className="mb-1 flex items-center gap-2 text-[13px] font-semibold text-muted"><StatusIcon status={s} size={14} />{STATUS_NAME[s]}<span className="font-normal">{l.length}</span></h3><div className="-mx-2">{l.map((t) => <TaskLine key={t.id} task={t} showProject={false} />)}</div></section>
          ))}
        </Panel>
        <div className="grid content-start gap-5">
          <Panel title="People"><ul className="grid gap-3">{members.filter((m) => p.memberIds.includes(m.id)).sort((a, b) => Number(b.id === p.leadId) - Number(a.id === p.leadId)).map((m) => (
            <li key={m.id}><Link href={`/app/team?member=${m.id}`} className="flex items-center gap-3 hover:underline"><Avatar member={m} size={32} /><span className="text-sm font-medium">{m.name}<span className="block text-[13px] font-normal text-muted">{m.id === p.leadId ? "Project lead" : m.title}</span></span></Link></li>
          ))}</ul></Panel>
          <Panel title="Activity">{recent.length ? <ul className="grid gap-4">{recent.map((a) => <li key={a.id}><ActivityItem a={a} /></li>)}</ul> : <p className="text-sm text-muted">Nothing has changed on this project recently.</p>}</Panel>
        </div>
      </div>
    </>
  );
}
