"use client";
import { AlertTriangle, CheckCircle2, CirclePause, CircleDashed, CircleDot, ChevronsUp, ChevronUp, Equal, ChevronDown } from "lucide-react";
import clsx from "clsx";
import type { LineColor, Priority, ProjectStatus, TaskStatus } from "@/lib/types";
import { PROJECT_STATUS_NAME, STATUS_NAME } from "@/lib/store";

/** The FlowSync mark: two lines that run into one stop. */
export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="#ffc72c" />
      <path d="M5 9.5h5.5L17 16M5 22.5h5.5L17 16" fill="none" stroke="#14203a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 16h3" stroke="#14203a" strokeWidth="3.4" />
      <circle cx="22.6" cy="16" r="4" fill="#ffc72c" stroke="#14203a" strokeWidth="3.2" />
    </svg>
  );
}
export function Wordmark() {
  return <span className="flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.035em]"><Logo />FlowSync</span>;
}

const RING: Record<TaskStatus, { c: string; f: number }> = { todo: { c: "var(--line-strong)", f: 0 }, doing: { c: "var(--l1)", f: 0.5 }, review: { c: "var(--l5)", f: 0.78 }, done: { c: "var(--l3)", f: 1 } };
export function StatusIcon({ status, size = 16 }: { status: TaskStatus; size?: number }) {
  const { c, f } = RING[status];
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" role="img" aria-label={STATUS_NAME[status]} className="shrink-0">
      {status === "done" ? (
        <><circle cx="8" cy="8" r="7.2" fill={c} /><path d="m4.9 8.2 2.1 2.1 4.1-4.3" fill="none" stroke="var(--surface)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></>
      ) : (
        <><circle cx="8" cy="8" r="6.4" fill="none" stroke={c} strokeWidth="1.7" strokeDasharray={status === "todo" ? "2.4 1.6" : undefined} />{f > 0 && <circle cx="8" cy="8" r="2" fill="none" stroke={c} strokeWidth="4" pathLength="1" strokeDasharray={`${f} 1`} transform="rotate(-90 8 8)" />}</>
      )}
    </svg>
  );
}

const PRI = { urgent: ChevronsUp, high: ChevronUp, medium: Equal, low: ChevronDown };
export const PRIORITY_NAME: Record<Priority, string> = { urgent: "Urgent", high: "High", medium: "Medium", low: "Low" };
export function PriorityMark({ priority, label }: { priority: Priority; label?: boolean }) {
  const Icon = PRI[priority];
  return (
    <span className={clsx("inline-flex shrink-0 items-center gap-1 text-xs font-semibold", priority === "urgent" ? "text-danger" : priority === "high" ? "text-warn" : "text-muted")} title={`${PRIORITY_NAME[priority]} priority`}>
      <Icon size={15} strokeWidth={2.6} aria-hidden />{label ? PRIORITY_NAME[priority] : <span className="sr-only">{PRIORITY_NAME[priority]} priority</span>}
    </span>
  );
}

const PS = { planned: CircleDashed, active: CircleDot, "at-risk": AlertTriangle, paused: CirclePause, done: CheckCircle2 };
export function ProjectStatusIcon({ status, size = 15 }: { status: ProjectStatus; size?: number }) {
  const Icon = PS[status];
  return <Icon size={size} aria-hidden className={clsx("shrink-0", status === "at-risk" ? "text-danger" : status === "active" || status === "done" ? "text-ok" : "text-muted")} />;
}
export function ProjectStatusLabel({ status }: { status: ProjectStatus }) {
  return <span className="inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap"><ProjectStatusIcon status={status} />{PROJECT_STATUS_NAME[status]}</span>;
}

/**
 * A project drawn as a line. With stops, it is filled up to the last stop reached.
 * Without stops, it is a plain bar filled to `percent`.
 */
export function Track({ color, percent = 0, stops = [], label, height = 6 }: { color: LineColor; percent?: number; stops?: { name: string; done: boolean }[]; label: string; height?: number }) {
  const c = `var(--${color})`;
  const reached = stops.filter((s) => s.done).length;
  const last = stops.findLastIndex((s) => s.done) + 1;
  const at = (i: number) => (stops.length === 1 ? "100%" : `calc(7px + (100% - 14px) * ${i / (stops.length - 1)})`);
  const width = stops.length ? (last === 0 ? "0%" : stops.length === 1 ? "100%" : at(last - 1)) : `${percent}%`;
  return (
    <div role="progressbar" aria-valuenow={stops.length ? reached : percent} aria-valuemin={0} aria-valuemax={stops.length || 100} aria-label={label} className="relative flex h-4 items-center">
      <div className="w-full overflow-hidden rounded-full" style={{ height, background: `color-mix(in srgb, ${c} 24%, var(--surface))` }}>
        <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ background: c, width }} />
      </div>
      {stops.map((s, i) => (
        <span key={i} title={`${s.name}${s.done ? ", reached" : ""}`} className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] transition-colors duration-300" style={{ left: at(i), borderColor: c, background: s.done ? c : "var(--surface)" }} />
      ))}
    </div>
  );
}
