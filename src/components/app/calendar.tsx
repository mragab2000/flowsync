"use client";
import { DndContext, DragOverlay, MouseSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import clsx from "clsx";
import { CalendarPlus, ChevronLeft, ChevronRight, Flag, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { addDays, fromISO, longDate, shortDate, toISO, today } from "@/lib/date";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { Avatar, Button, FilterMenu, IconButton, Menu } from "../ui";
import { useOpenTask } from "./hooks";
import { PageHead, Panel, TaskLine } from "./parts";

function Chip({ task, color }: { task: Task; color?: string }) {
  const open = useOpenTask();
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id });
  return (
    <button ref={setNodeRef} {...listeners} type="button" onClick={() => open(task.id)} title={task.title} className={clsx("flex h-6 w-full items-center gap-1.5 rounded-[6px] px-1.5 text-left text-xs font-medium hover:brightness-95", isDragging && "opacity-40", task.status === "done" && "line-through")} style={{ background: `color-mix(in srgb, var(--${color ?? "l1"}) 18%, var(--surface))` }}>
      <span className="truncate">{task.title}</span></button>
  );
}
function Day({ iso, children, className }: { iso: string; children: ReactNode; className: string }) {
  const { setNodeRef, isOver } = useDroppable({ id: iso });
  return <div ref={setNodeRef} className={clsx(className, isOver && "bg-signal/25!")}>{children}</div>;
}

export function CalendarPage() {
  const { tasks, projects, members, prefs, updateTask } = useStore();
  const t0 = today();
  const router = useRouter();
  const openTask = useOpenTask();
  const [month, setMonth] = useState(t0.slice(0, 7));
  const [picked, setPicked] = useState(t0);
  const [project, setProject] = useState("all");
  const [person, setPerson] = useState("all");
  const [drag, setDrag] = useState<string | null>(null);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }));
  const first = `${month}-01`;
  const offset = (fromISO(first).getDay() - (prefs.weekStart === "monday" ? 1 : 0) + 7) % 7;
  const start = addDays(first, -offset);
  const dim = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const days = Array.from({ length: Math.ceil((offset + dim) / 7) * 7 }, (_, i) => addDays(start, i));
  const color = (id: string) => projects.find((p) => p.id === id)?.color;
  const { byDay, stops } = useMemo(() => {
    const byDay = new Map<string, Task[]>();
    tasks.filter((t) => t.due && (project === "all" || t.projectId === project) && (person === "all" || t.assigneeId === person)).forEach((t) => byDay.set(t.due!, [...(byDay.get(t.due!) ?? []), t]));
    const stops = new Map<string, { name: string; project: string; id: string; color: string }[]>();
    if (person === "all") projects.filter((p) => project === "all" || p.id === project).forEach((p) => p.milestones.forEach((m) => stops.set(m.date, [...(stops.get(m.date) ?? []), { name: m.name, project: p.name, id: p.id, color: p.color }])));
    return { byDay, stops };
  }, [tasks, projects, project, person]);
  const go = (n: number) => { const d = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + n, 1); setMonth(toISO(d).slice(0, 7)); };
  const label = fromISO(first).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const dragged = tasks.find((t) => t.id === drag);

  return (
    <>
      <PageHead title="Calendar" sub={<><span className="max-sm:hidden">Drag a task to another day to change its due date.</span><span className="sm:hidden">Tap a day to see what is due.</span></>}><Button variant="primary" onClick={() => useUI.getState().openTaskForm({ due: picked })}><Plus size={17} aria-hidden />New task</Button></PageHead>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center"><IconButton label="Previous month" icon={ChevronLeft} onClick={() => go(-1)} /><h2 aria-live="polite" className="heading w-44 text-center text-lg">{label}</h2><IconButton label="Next month" icon={ChevronRight} onClick={() => go(1)} /></div>
        <Button size="sm" onClick={() => { setMonth(t0.slice(0, 7)); setPicked(t0); }}>Today</Button>
        <span className="flex gap-2 sm:ml-auto">
          <FilterMenu label="Project" value={project} onChange={setProject} options={[{ value: "all", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name, icon: <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} /> }))]} />
          <FilterMenu label="Assignee" value={person} onChange={setPerson} options={[{ value: "all", label: "Anyone" }, ...members.map((m) => ({ value: m.id, label: m.name, icon: <Avatar member={m} size={20} /> }))]} />
        </span>
      </div>
      <DndContext id="calendar" sensors={sensors} collisionDetection={pointerWithin} onDragStart={(e) => setDrag(String(e.active.id))} onDragCancel={() => setDrag(null)}
        onDragEnd={({ active, over }) => { setDrag(null); const t = tasks.find((x) => x.id === active.id); if (over && t && t.due !== over.id) { const before = t.due; updateTask(t.id, { due: String(over.id) }); useUI.getState().toast(`Moved to ${shortDate(String(over.id))}`, { label: "Undo", run: () => updateTask(t.id, { due: before }) }); } }}>
        <div className="panel overflow-hidden">
          <div className="grid grid-cols-7 border-b text-center text-[13px] text-muted">{days.slice(0, 7).map((d) => <span key={d} className="py-2.5"><span className="sm:hidden">{fromISO(d).toLocaleDateString("en-GB", { weekday: "narrow" })}</span><span className="max-sm:hidden">{fromISO(d).toLocaleDateString("en-GB", { weekday: "short" })}</span></span>)}</div>
          <div className="grid grid-cols-7 gap-px bg-line">
            {days.map((d) => {
              const list = byDay.get(d) ?? [], st = stops.get(d) ?? [];
              const out = !d.startsWith(month), isToday = d === t0;
              const room = Math.max(0, 3 - st.length), rest = list.length > room ? list.slice(Math.max(0, room - 1)) : [];
              return (
                <Day key={d} iso={d} className={clsx("group/day relative flex min-h-15 flex-col gap-1 p-1 sm:min-h-[124px] sm:p-1.5", out ? "bg-bg" : "bg-surface", picked === d && "max-sm:outline-2 max-sm:-outline-offset-2 max-sm:outline-ink")}>
                  <div className="flex items-center justify-between max-sm:justify-center">
                    <span className={clsx("grid size-7 place-items-center rounded-full text-[13px]", isToday ? "bg-signal font-bold text-[#14203a]" : out ? "text-muted" : "font-medium")}>{Number(d.slice(8))}</span>
                    <IconButton label={`Add a task on ${longDate(d)}`} icon={Plus} size={15} className="size-7! opacity-0 group-hover/day:opacity-100 focus-visible:opacity-100 max-sm:hidden" onClick={() => useUI.getState().openTaskForm({ due: d })} />
                  </div>
                  <div className="grid grid-cols-1 gap-1 max-sm:hidden">
                    {st.map((s) => <button key={s.id + s.name} type="button" title={`${s.project}: ${s.name}`} onClick={() => router.push(`/app/projects/view?id=${s.id}`)} className="flex h-6 items-center gap-1.5 rounded-[6px] px-1 text-left text-xs font-semibold hover:bg-sunken"><Flag size={12} className="shrink-0" style={{ color: `var(--${s.color})`, fill: `var(--${s.color})` }} aria-hidden /><span className="truncate">{s.name}</span></button>)}
                    {(rest.length ? list.slice(0, Math.max(0, room - 1)) : list).map((t) => <Chip key={t.id} task={t} color={color(t.projectId)} />)}
                    {rest.length > 0 && <Menu label={`${rest.length} more on ${longDate(d)}`} className="h-6 rounded-[6px] px-1.5 text-left text-xs font-semibold text-muted hover:bg-sunken hover:text-ink" trigger={`${rest.length} more`} items={rest.map((t) => ({ label: t.title, onSelect: () => openTask(t.id) }))} />}
                  </div>
                  <div className="flex justify-center gap-0.5 sm:hidden">{st.length > 0 && <Flag size={9} aria-hidden style={{ color: `var(--${st[0].color})`, fill: `var(--${st[0].color})` }} />}{list.slice(0, 3).map((t) => <i key={t.id} className="size-1.5 rounded-full" style={{ background: `var(--${color(t.projectId) ?? "l1"})` }} />)}</div>
                  <button type="button" aria-label={`${longDate(d)}, ${list.length} tasks`} aria-pressed={picked === d} onClick={() => setPicked(d)} className="absolute inset-0 sm:hidden" />
                </Day>
              );
            })}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>{dragged && <div className="flex h-7 max-w-52 items-center rounded-[6px] px-2 text-xs font-semibold shadow-panel" style={{ background: `color-mix(in srgb, var(--${color(dragged.projectId) ?? "l1"}) 30%, var(--surface))` }}><span className="truncate">{dragged.title}</span></div>}</DragOverlay>
      </DndContext>
      <div className="mt-4 sm:hidden">
        <Panel title={longDate(picked)} action={<IconButton label="Add a task on this day" icon={CalendarPlus} onClick={() => useUI.getState().openTaskForm({ due: picked })} />}>
          {(stops.get(picked) ?? []).map((s) => <p key={s.id + s.name} className="mb-2 flex items-center gap-2 text-sm"><Flag size={14} aria-hidden style={{ color: `var(--${s.color})`, fill: `var(--${s.color})` }} /><b className="font-semibold">{s.name}</b><span className="text-muted">{s.project}</span></p>)}
          {(byDay.get(picked) ?? []).length ? <div className="-mx-2">{byDay.get(picked)!.map((t) => <TaskLine key={t.id} task={t} />)}</div> : <p className="text-sm text-muted">No tasks are due on this day.</p>}
        </Panel>
      </div>
    </>
  );
}
