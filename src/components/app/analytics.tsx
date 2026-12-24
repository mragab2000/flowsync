"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Table2, LineChart } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { MEMBER_MONTHS, MONTHLY, SEEDED } from "@/lib/seed";
import { STATUS_NAME, projectProgress, useStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";
import { StatusIcon, Track } from "../marks";
import { FilterMenu, IconButton, Segmented } from "../ui";
import { PageHead, Panel } from "./parts";

const months = () => Array.from({ length: 12 }, (_, i) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() - 11 + i, 1); });
const FILL: Record<TaskStatus, string> = { done: "var(--l3)", review: "var(--l5)", doing: "var(--l1)", todo: "var(--line-strong)" };

export function AnalyticsPage() {
  const { tasks, projects, members } = useStore();
  const [range, setRange] = useState<"3" | "6" | "12">("12");
  const [who, setWho] = useState<"month" | "quarter">("quarter");
  const [project, setProject] = useState("all");
  const [table, setTable] = useState(false);
  const doneNow = tasks.filter((t) => t.status === "done").length;

  // Eleven months are sample history. The current month also counts what you do in the app.
  const series = useMemo(() => {
    const ms = months();
    return MONTHLY.map((m, i) => ({ date: ms[i], done: i === 11 ? Math.max(0, m.done + doneNow - SEEDED.done) : m.done, created: i === 11 ? Math.max(0, m.created + tasks.length - SEEDED.tasks) : m.created })).slice(-Number(range));
  }, [range, doneNow, tasks.length]);
  const cur = series.at(-1)!, prev = MONTHLY[10];
  const scope = tasks.filter((t) => project === "all" || t.projectId === project);
  const counts = (["done", "review", "doing", "todo"] as TaskStatus[]).map((s) => ({ s, n: scope.filter((t) => t.status === s).length }));
  const people = members.map((m) => {
    const h = MEMBER_MONTHS[m.id] ?? [0, 0, 0];
    return { m, n: who === "month" ? h[2] : h[0] + h[1] + h[2] };
  }).sort((a, b) => b.n - a.n);
  const top = Math.max(1, ...people.map((p) => p.n));
  const closed = tasks.filter((t) => t.completedAt && t.due);
  const onTime = closed.length ? Math.round((closed.filter((t) => t.completedAt!.slice(0, 10) <= t.due!).length / closed.length) * 100) : 0;
  const delta = cur.done - prev.done;
  const stats: [string, string, string][] = [
    [String(cur.done), "tasks finished this month", delta === 0 ? "Same as last month" : `${Math.abs(delta)} ${delta > 0 ? "more" : "fewer"} than last month`],
    [`${onTime}%`, "finished on time", `${closed.length} finished tasks with a due date`],
    [String(tasks.length - doneNow), "tasks open", `${tasks.filter((t) => t.status === "review").length} waiting for review`],
    [String(projects.filter((p) => p.status === "active" || p.status === "at-risk").length), "projects moving", `${projects.filter((p) => p.status === "at-risk").length} at risk`],
  ];

  return (
    <>
      <PageHead title="Analytics" sub="Past months are sample history. This month includes your own changes." />
      <ul className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border bg-line xl:grid-cols-4">{stats.map(([n, l, d]) => <li key={l} className="bg-surface p-5"><p className="text-3xl font-bold tracking-tight">{n}</p><p className="mt-1 text-sm font-medium">{l}</p><p className="mt-0.5 text-[13px] text-muted">{d}</p></li>)}</ul>

      <Panel title="Monthly activity" action={<div className="flex items-center gap-2"><Segmented id="range" label="Months" value={range} onChange={setRange} options={[{ value: "3", label: "3 mo" }, { value: "6", label: "6 mo" }, { value: "12", label: "12 mo" }]} /><IconButton label={table ? "Show as chart" : "Show as table"} icon={table ? LineChart : Table2} onClick={() => setTable(!table)} /></div>}>
        {table ? (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-muted"><tr className="border-b"><th className="py-2 font-medium" scope="col">Month</th><th className="py-2 text-right font-medium" scope="col">Finished</th><th className="py-2 text-right font-medium" scope="col">Created</th></tr></thead><tbody>{series.map((s) => <tr key={s.date.toISOString()} className="border-b last:border-0"><th scope="row" className="py-2 font-medium">{s.date.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</th><td className="text-right">{s.done}</td><td className="text-right">{s.created}</td></tr>)}</tbody></table></div>
        ) : <MonthChart data={series} />}
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Task completion" action={<FilterMenu label="All projects" value={project} onChange={setProject} options={[{ value: "all", label: "All projects" }, ...projects.map((p) => ({ value: p.id, label: p.name, icon: <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} /> }))]} />}>
          <p className="text-[42px] leading-none font-bold tracking-tight">{scope.length ? Math.round((counts[0].n / scope.length) * 100) : 0}%</p>
          <p className="mt-1.5 text-sm text-muted">{counts[0].n} of {scope.length} tasks are done</p>
          <div className="mt-6 flex h-5 gap-[3px]" role="img" aria-label={counts.map((c) => `${STATUS_NAME[c.s]} ${c.n}`).join(", ")}>{scope.length === 0 ? <span className="flex-1 rounded bg-sunken" /> : counts.filter((c) => c.n).map((c) => <motion.span key={c.s} layout className="rounded-[4px]" title={`${STATUS_NAME[c.s]}: ${c.n}`} style={{ flexGrow: c.n, flexBasis: 0, background: FILL[c.s] }} />)}</div>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{counts.map((c) => <li key={c.s}><Link href={`/app/tasks?status=${c.s}`} className="block rounded-[9px] hover:underline"><span className="flex items-center gap-2 text-[13px] text-muted"><StatusIcon status={c.s} size={14} />{STATUS_NAME[c.s]}</span><b className="mt-0.5 block text-xl font-semibold">{c.n}</b></Link></li>)}</ul>
        </Panel>
        <Panel title="Team productivity" action={<Segmented id="who" label="Period" value={who} onChange={setWho} options={[{ value: "month", label: "1 month" }, { value: "quarter", label: "3 months" }]} />}>
          <p className="mb-4 text-sm text-muted">Tasks finished by each person, from sample history</p>
          <ul className="grid gap-2.5">{people.map(({ m, n }) => (
            <motion.li layout key={m.id} transition={{ duration: 0.3 }} className="grid grid-cols-[112px_1fr] items-center gap-3 text-sm" title={`${m.name}: ${n} tasks`}><Link href={`/app/team?member=${m.id}`} className="truncate hover:underline">{m.name}</Link>
              <span className="flex items-center gap-2.5"><motion.span className="h-4 min-w-0.5 rounded-r-[4px] bg-[var(--l1)]" initial={{ width: 0 }} animate={{ width: `${(n / top) * 86}%` }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} /><b className="font-semibold">{n}</b></span></motion.li>
          ))}</ul>
        </Panel>
      </div>

      <Panel title="Project progress" className="mt-5">
        {projects.length === 0 ? <p className="text-sm text-muted">Create a project to see its progress.</p> : <ul className="grid gap-x-12 gap-y-6 lg:grid-cols-2">{projects.map((p) => { const g = projectProgress(p.id, tasks); return (
          <li key={p.id}><div className="mb-1.5 flex justify-between text-sm"><Link href={`/app/projects/view?id=${p.id}`} className="font-semibold hover:underline">{p.name}</Link><span className="text-muted">{g.done}/{g.total}<b className="ml-3 font-semibold text-ink">{g.percent}%</b></span></div><Track color={p.color} percent={g.percent} label={`${p.name} progress`} /></li>
        ); })}</ul>}
      </Panel>
    </>
  );
}

function MonthChart({ data }: { data: { date: Date; done: number; created: number }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const max = Math.ceil(Math.max(...data.flatMap((d) => [d.done, d.created])) / 25) * 25;
  const n = data.length;
  const x = (i: number) => ((i + 0.5) / n) * 100, y = (v: number) => 100 - (v / max) * 100;
  const line = (k: "done" | "created") => data.map((d, i) => `${i ? "L" : "M"}${x(i)} ${y(d[k])}`).join("");
  const name = (d: Date, l: "short" | "long" = "short") => d.toLocaleDateString("en-GB", { month: l, ...(l === "long" ? { year: "numeric" } : {}) });
  const cur = at === null ? null : data[at];
  const S = [["done", "Finished", "var(--l1)"], ["created", "Created", "var(--l5)"]] as const;
  return (
    <div>
      <ul className="mb-3 flex gap-5 text-[13px]">{S.map(([k, l, c]) => <li key={k} className="flex items-center gap-2"><i className="h-0.5 w-5 rounded" style={{ background: c }} />{l}</li>)}</ul>
      <div className="flex gap-3">
        <div className="relative w-7 text-right text-xs text-muted" aria-hidden>{[0, 25, 50, 75, 100].filter((v) => v <= max).map((v) => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(v)}%` }}>{v}</span>)}</div>
        <div ref={box} tabIndex={0} role="group" aria-label="Tasks finished and created per month. Use the left and right arrow keys to read each month." className="relative h-60 flex-1 touch-pan-y"
          onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n)))); }} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onFocus={() => setAt((v) => v ?? n - 1)}
          onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setAt((v) => Math.max(0, Math.min(n - 1, (v ?? n - 1) + d))); } }}>
          {[0, 25, 50, 75, 100].filter((v) => v <= max).map((v) => <i key={v} className="absolute inset-x-0 h-px bg-line" style={{ top: `${y(v)}%` }} />)}
          {at !== null && <i className="absolute inset-y-0 w-px bg-line-strong" style={{ left: `${x(at)}%` }} />}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>{S.map(([k, , c]) => <motion.path key={k + n} d={line(k)} fill="none" stroke={c} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} />)}</svg>
          {S.map(([k, , c]) => data.map((d, i) => (i === at || i === n - 1) && <i key={k + i} className="absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-surface" style={{ left: `${x(i)}%`, top: `${y(d[k])}%`, background: c }} />))}
          {cur && <div role="status" className={clsx("pointer-events-none absolute top-0 z-10 w-40 rounded-[10px] border bg-raised p-3 text-[13px] shadow-panel", at! < n / 2 ? "ml-3" : "-translate-x-full -ml-3")} style={{ left: `${x(at!)}%` }}><p className="mb-1.5 font-semibold">{name(cur.date, "long")}</p>{S.map(([k, l, c]) => <p key={k} className="flex items-center gap-2"><i className="size-2 rounded-full" style={{ background: c }} />{l}<b className="ml-auto">{cur[k]}</b></p>)}</div>}
        </div>
      </div>
      <div className="mt-2 ml-10 grid text-center text-xs text-muted" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} aria-hidden>{data.map((d, i) => <span key={i} className={clsx(n === 12 && i % 2 === 0 && "max-sm:invisible")}>{name(d.date)}</span>)}</div>
    </div>
  );
}
