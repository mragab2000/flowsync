"use client";
import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, closestCorners, pointerWithin, useDroppable, useSensor, useSensors, type CollisionDetection, type DragEndEvent, type DragOverEvent, type KeyboardCoordinateGetter } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { MessageSquare, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_NAME, useStore } from "@/lib/store";
import type { Task, TaskStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { PriorityMark, StatusIcon } from "../marks";
import { Avatar, FilterMenu, IconButton } from "../ui";
import { useOpenTask } from "./hooks";
import { Due, PageHead } from "./parts";
import { matchTask } from "./tasks";

const COLS: TaskStatus[] = ["todo", "doing", "review", "done"];
type Cols = Record<TaskStatus, string[]>;
const midX = (r: { left: number; width: number }) => r.left + r.width / 2;

/** Mouse and touch use the pointer. The keyboard uses the column under the card, then the nearest card in it. */
const collide: CollisionDetection = (a) => {
  if (a.pointerCoordinates) { const p = pointerWithin(a); return p.length ? p : closestCorners(a); }
  const x = midX(a.collisionRect);
  const col = a.droppableContainers.filter((d) => COLS.includes(d.id as TaskStatus)).sort((m, n) => Math.abs(midX(a.droppableRects.get(m.id)!) - x) - Math.abs(midX(a.droppableRects.get(n.id)!) - x))[0];
  const r = a.droppableRects.get(col.id)!;
  const cards = a.droppableContainers.filter((d) => { const c = a.droppableRects.get(d.id); return c && d.id !== col.id && !COLS.includes(d.id as TaskStatus) && midX(c) > r.left && midX(c) < r.left + r.width; });
  return cards.length ? closestCenter({ ...a, droppableContainers: cards }) : [{ id: col.id }];
};

/** Left and right jump one whole column. Up and down step through the cards. */
const keyboardMove: KeyboardCoordinateGetter = (event, args) => {
  const step = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0;
  const { collisionRect, droppableRects } = args.context;
  if (!step || !collisionRect) return sortableKeyboardCoordinates(event, args);
  event.preventDefault();
  const x = midX(collisionRect);
  const rects = COLS.map((c) => droppableRects.get(c)!);
  const here = rects.reduce((best, r, i) => (Math.abs(midX(r) - x) < Math.abs(midX(rects[best]) - x) ? i : best), 0);
  const to = rects[here + step];
  return to ? { x: to.left + (to.width - collisionRect.width) / 2, y: args.currentCoordinates.y } : undefined;
};

function CardBody({ task, lifted }: { task: Task; lifted?: boolean }) {
  const { projects, members } = useStore();
  const p = projects.find((x) => x.id === task.projectId);
  return (
    <div className={clsx("rounded-[11px] border bg-raised p-3.5 text-left transition-shadow", lifted ? "rotate-2 cursor-grabbing border-line-strong shadow-panel" : "hover:border-line-strong")}>
      <div className="mb-1.5 flex items-center gap-2 text-[13px] text-muted">{p && <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} />}<span className="truncate">{p?.name}</span><span className="ml-auto"><PriorityMark priority={task.priority} /></span></div>
      <p className="text-sm leading-snug font-semibold">{task.title}</p>
      <div className="mt-3 flex items-center gap-3"><Due task={task} />{task.comments.length > 0 && <span className="flex items-center gap-1 text-[13px] text-muted"><MessageSquare size={13} aria-hidden />{task.comments.length}<span className="sr-only"> comments</span></span>}<span className="ml-auto"><Avatar member={members.find((m) => m.id === task.assigneeId)} size={24} /></span></div>
    </div>
  );
}

function Card({ task }: { task: Task }) {
  const open = useOpenTask();
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: task.id });
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} aria-label={`${task.title}. ${STATUS_NAME[task.status]}. Enter opens it, Space picks it up.`} style={{ transform: CSS.Translate.toString(transform), transition }} className={clsx("cursor-grab touch-manipulation rounded-[11px]", isDragging && "opacity-35")}
      onClick={() => open(task.id)} onKeyDown={(e) => { if (e.key === "Enter" && !isDragging) { e.preventDefault(); open(task.id); } else (listeners?.onKeyDown as ((e: React.KeyboardEvent) => void) | undefined)?.(e); }}>
      <CardBody task={task} />
    </div>
  );
}

function Column({ status, ids, byId, projectId, over }: { status: TaskStatus; ids: string[]; byId: Map<string, Task>; projectId?: string; over: boolean }) {
  const { setNodeRef } = useDroppable({ id: status });
  const add = () => useUI.getState().openTaskForm({ status, projectId });
  return (
    <section aria-label={STATUS_NAME[status]} className={clsx("flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col rounded-[14px] p-2 transition-colors xl:w-auto xl:max-w-none xl:min-w-0 xl:flex-1", over ? "bg-line" : "bg-sunken")}>
      <header className="flex h-10 items-center gap-2 px-2"><StatusIcon status={status} /><h2 className="text-sm font-semibold">{STATUS_NAME[status]}</h2><span className="text-[13px] text-muted">{ids.length}</span><IconButton label={`Add a task to ${STATUS_NAME[status]}`} icon={Plus} size={17} className="ml-auto hover:bg-surface!" onClick={add} /></header>
      <div ref={setNodeRef} className="flex min-h-40 flex-1 flex-col gap-2 p-1">
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>{ids.map((id) => { const t = byId.get(id); return t && <Card key={id} task={t} />; })}</SortableContext>
        {ids.length === 0 && <button type="button" onClick={add} className="grid flex-1 place-items-center rounded-[11px] border border-dashed border-line-strong p-6 text-sm text-muted hover:text-ink">Drop a card here or add a task</button>}
      </div>
    </section>
  );
}

export function BoardPage() {
  const { tasks, projects, members, moveTask } = useStore();
  const [q, setQ] = useState("");
  const [project, setProject] = useState("all");
  const [person, setPerson] = useState("all");
  const [drag, setDrag] = useState<{ id: string; cols: Cols } | null>(null);
  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
  const base = useMemo(() => {
    const v = tasks.filter((t) => matchTask(t, { q, project, person })).sort((a, b) => a.order - b.order);
    return Object.fromEntries(COLS.map((s) => [s, v.filter((t) => t.status === s).map((t) => t.id)])) as Cols;
  }, [tasks, q, project, person]);
  const cols = drag?.cols ?? base;
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardMove, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }));
  const find = (c: Cols, id: string) => (COLS.includes(id as TaskStatus) ? (id as TaskStatus) : COLS.find((s) => c[s].includes(id)));

  const onOver = ({ active, over }: DragOverEvent) => {
    if (!drag || !over) return;
    const from = find(drag.cols, String(active.id)), to = find(drag.cols, String(over.id));
    if (!from || !to || from === to) return;
    const target = drag.cols[to];
    const oi = target.indexOf(String(over.id));
    const below = oi >= 0 && active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height / 2;
    const i = oi < 0 ? target.length : oi + (below ? 1 : 0);
    setDrag({ ...drag, cols: { ...drag.cols, [from]: drag.cols[from].filter((x) => x !== active.id), [to]: [...target.slice(0, i), String(active.id), ...target.slice(i)] } });
  };
  const onEnd = ({ active, over }: DragEndEvent) => {
    if (drag && over) {
      const id = String(active.id), s = find(drag.cols, id)!;
      let list = drag.cols[s];
      const a = list.indexOf(id), b = list.indexOf(String(over.id));
      if (b >= 0 && a !== b) list = arrayMove(list, a, b);
      if (base[s].join() !== list.join()) moveTask(id, s, list[list.indexOf(id) + 1] ?? null);
    }
    setDrag(null);
  };
  const activeTask = drag && byId.get(drag.id);
  const overCol = drag && find(drag.cols, drag.id);

  return (
    <>
      <PageHead title="Board" sub="Drag a card to move it. With a keyboard, press Space and use the arrow keys." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-64"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden /><input type="search" className="field h-9 min-h-9! pl-9!" placeholder="Search cards" aria-label="Search cards" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <FilterMenu label="Project" value={project} onChange={setProject} options={[{ value: "all", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name, icon: <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} /> }))]} />
        <FilterMenu label="Assignee" value={person} onChange={setPerson} options={[{ value: "all", label: "Anyone" }, { value: "none", label: "Nobody yet" }, ...members.map((m) => ({ value: m.id, label: m.name, icon: <Avatar member={m} size={20} /> }))]} />
        {(q || project !== "all" || person !== "all") && <button type="button" className="px-2 text-[13px] font-semibold text-link hover:underline" onClick={() => { setQ(""); setProject("all"); setPerson("all"); }}>Clear filters</button>}
      </div>
      <DndContext id="board" sensors={sensors} collisionDetection={collide} onDragStart={({ active }) => setDrag({ id: String(active.id), cols: base })} onDragOver={onOver} onDragEnd={onEnd} onDragCancel={() => setDrag(null)}>
        <div className="scroll-thin relative -mx-4 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0" style={drag ? { scrollSnapType: "none" } : undefined}>
          {COLS.map((s) => <Column key={s} status={s} ids={cols[s]} byId={byId} projectId={project === "all" ? undefined : project} over={overCol === s} />)}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2,0.8,0.2,1)" }}>{activeTask && <CardBody task={activeTask} lifted />}</DragOverlay>
      </DndContext>
    </>
  );
}
