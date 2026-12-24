"use client";
import clsx from "clsx";
import { ListPlus, MoreHorizontal, Plus, Search, SearchX, Trash2, ExternalLink } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { addDays, today } from "@/lib/date";
import { ME } from "@/lib/seed";
import { STATUS_NAME, useStore } from "@/lib/store";
import type { Priority, Task, TaskStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { PRIORITY_NAME, PriorityMark, StatusIcon } from "../marks";
import { Avatar, Button, EmptyState, FilterMenu, Menu } from "../ui";
import { useOpenTask } from "./hooks";
import { Due, PageHead } from "./parts";
import { askDeleteTask } from "./task-drawer";

const RANK: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
const STATUSES = Object.keys(STATUS_NAME) as TaskStatus[];

export function matchTask(t: Task, f: { q: string; project: string; person: string; priority?: string }) {
  const s = f.q.trim().toLowerCase();
  return (!s || `${t.title} ${t.key} ${t.tags.join(" ")}`.toLowerCase().includes(s)) && (f.project === "all" || t.projectId === f.project) && (f.person === "all" || (f.person === "none" ? !t.assigneeId : t.assigneeId === f.person)) && (!f.priority || f.priority === "all" || t.priority === f.priority);
}

export function TaskStatusMenu({ task }: { task: Task }) {
  const update = useStore((s) => s.updateTask);
  return <Menu label={`Status of ${task.title}: ${STATUS_NAME[task.status]}. Change`} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-sunken" trigger={<StatusIcon status={task.status} size={18} />}
    items={STATUSES.map((s) => ({ label: STATUS_NAME[s], icon: <StatusIcon status={s} />, checked: s === task.status, onSelect: () => update(task.id, { status: s }) }))} />;
}

export function TasksPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { tasks, projects, members, prefs, updateTask } = useStore();
  const [q, setQ] = useState("");
  const [project, setProject] = useState("all");
  const [person, setPerson] = useState("all");
  const [priority, setPriority] = useState("all");
  const [status, setStatusState] = useState(params.get("status") ?? "open");
  const [due, setDueState] = useState(params.get("due") ?? "any");
  const [sort, setSort] = useState("due");
  const open = useOpenTask();
  // Links from the overview set these in the address. Changing a filter by hand clears it.
  const drop = () => { if (params.get("status") || params.get("due")) router.replace("/app/tasks", { scroll: false }); };
  const setStatus = (v: string) => { setStatusState(v); drop(); };
  const setDue = (v: string) => { setDueState(v); drop(); };

  const list = useMemo(() => {
    const t0 = today(), wk = addDays(t0, 6);
    return tasks.filter((t) => matchTask(t, { q, project, person, priority }) && (status === "all" || (status === "open" ? t.status !== "done" : t.status === status)) && (due === "any" || (t.due && t.status !== "done" && (due === "late" ? t.due < t0 : due === "today" ? t.due === t0 : t.due >= t0 && t.due <= wk))))
      .sort((a, b) => (sort === "priority" ? RANK[a.priority] - RANK[b.priority] : sort === "new" ? b.createdAt.localeCompare(a.createdAt) : status === "done" ? (b.completedAt ?? "").localeCompare(a.completedAt ?? "") : (a.due ?? "9999").localeCompare(b.due ?? "9999")));
  }, [tasks, q, project, person, priority, status, due, sort]);
  const filtered = q || project !== "all" || person !== "all" || priority !== "all" || status !== "open" || due !== "any";
  const clear = () => { setQ(""); setProject("all"); setPerson("all"); setPriority("all"); setStatusState("open"); setDueState("any"); drop(); };
  const pad = prefs.density === "compact" ? "py-0.5" : "py-2";

  return (
    <>
      <PageHead title="Tasks" sub={`${tasks.filter((t) => t.status !== "done").length} open, ${tasks.filter((t) => t.status === "done").length} done`}><Button variant="primary" onClick={() => useUI.getState().openTaskForm({})}><Plus size={17} aria-hidden />New task</Button></PageHead>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-64"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden /><input type="search" className="field h-9 min-h-9! pl-9!" placeholder="Search title, number or tag" aria-label="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <FilterMenu label="Open tasks" value={status} onChange={setStatus} options={[{ value: "open", label: "Open tasks" }, { value: "all", label: "Every status" }, ...STATUSES.map((s) => ({ value: s, label: STATUS_NAME[s], icon: <StatusIcon status={s} /> }))]} />
        <FilterMenu label="Due" value={due} onChange={setDue} options={[{ value: "any", label: "Any date" }, { value: "late", label: "Late" }, { value: "today", label: "Today" }, { value: "week", label: "Next 7 days" }]} />
        <FilterMenu label="Project" value={project} onChange={setProject} options={[{ value: "all", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name, icon: <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} /> }))]} />
        <FilterMenu label="Assignee" value={person} onChange={setPerson} options={[{ value: "all", label: "Anyone" }, { value: "none", label: "Nobody yet" }, ...members.map((m) => ({ value: m.id, label: m.id === ME ? `${m.name} (you)` : m.name, icon: <Avatar member={m} size={20} /> }))]} />
        <FilterMenu label="Priority" value={priority} onChange={setPriority} options={[{ value: "all", label: "Any priority" }, ...(Object.keys(PRIORITY_NAME) as Priority[]).map((p) => ({ value: p, label: PRIORITY_NAME[p], icon: <PriorityMark priority={p} /> }))]} />
        <FilterMenu label="Sort: Due date" value={sort} onChange={setSort} options={[{ value: "due", label: "Due date" }, { value: "priority", label: "Priority first" }, { value: "new", label: "Newest first" }]} />
        {filtered && <button type="button" className="px-2 text-[13px] font-semibold text-link hover:underline" onClick={clear}>Clear filters</button>}
      </div>
      <p className="sr-only" role="status">{list.length} tasks shown</p>
      {list.length === 0 ? (
        <div className="panel">{tasks.length === 0 ? <EmptyState icon={ListPlus} title="No tasks yet" body="Write down the next small thing that moves a project forward." action={<Button variant="primary" onClick={() => useUI.getState().openTaskForm({})}>Create a task</Button>} /> : <EmptyState icon={SearchX} title="No task matches" body="Try another word or remove a filter." action={<Button onClick={clear}>Clear filters</Button>} />}</div>
      ) : (
        <ul className="panel divide-y">
          {list.map((t) => {
            const p = projects.find((x) => x.id === t.projectId);
            return (
              <li key={t.id} className={clsx("flex items-center gap-2 px-2 transition-colors hover:bg-sunken/60 sm:px-3", pad)}>
                <TaskStatusMenu task={t} />
                <button type="button" onClick={() => open(t.id)} className="flex min-h-9 min-w-0 flex-1 flex-col justify-center text-left lg:flex-row lg:items-center lg:justify-start lg:gap-3">
                  <span className="w-16 shrink-0 text-[13px] text-muted max-lg:hidden">{t.key}</span>
                  <span className={clsx("text-sm font-medium max-lg:line-clamp-2 lg:truncate", t.status === "done" && "text-muted line-through decoration-line-strong")}>{t.title}</span>
                  <span className="flex items-center gap-2.5 text-[13px] text-muted lg:hidden">{p && <span className="flex items-center gap-1.5 truncate"><i className="h-1 w-3 shrink-0 rounded-full" style={{ background: `var(--${p.color})` }} />{p.name}</span>}<Due task={t} /></span>
                </button>
                {t.tags.slice(0, 2).map((g) => <button key={g} type="button" onClick={() => setQ(g)} aria-label={`Show tasks tagged ${g}`} className="rounded-[6px] bg-sunken px-2 py-0.5 text-xs text-muted hover:text-ink max-xl:hidden">{g}</button>)}
                {p && <span className="flex w-44 items-center gap-2 text-[13px] text-muted max-lg:hidden"><i className="h-1.5 w-4 shrink-0 rounded-full" style={{ background: `var(--${p.color})` }} /><span className="truncate">{p.name}</span></span>}
                <span className="w-28 max-lg:hidden"><Due task={t} /></span>
                <PriorityMark priority={t.priority} />
                <Menu label={`Assignee of ${t.title}. Change`} align="end" className="rounded-full max-sm:hidden" trigger={<Avatar member={members.find((m) => m.id === t.assigneeId)} size={26} />} items={[{ label: "Nobody yet", checked: !t.assigneeId, onSelect: () => updateTask(t.id, { assigneeId: null }) }, ...members.map((m) => ({ label: m.name, icon: <Avatar member={m} size={20} />, checked: m.id === t.assigneeId, onSelect: () => updateTask(t.id, { assigneeId: m.id }) }))]} />
                <Menu label={`More for ${t.title}`} align="end" className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-sunken hover:text-ink" trigger={<MoreHorizontal size={17} aria-hidden />} items={[{ label: "Open", icon: <ExternalLink size={16} />, onSelect: () => open(t.id) }, { label: "Delete task", icon: <Trash2 size={16} />, danger: true, onSelect: () => askDeleteTask(t) }]} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
