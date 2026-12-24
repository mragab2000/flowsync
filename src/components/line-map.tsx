"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { LineColor, ProjectStatus } from "@/lib/types";
import { PROJECT_STATUS_NAME } from "@/lib/store";
import { ProjectStatusIcon } from "./marks";

export interface MapLine {
  id: string; name: string; color: LineColor; status: ProjectStatus; percent: number;
  /** Days from today. */
  start: number; due: number; stops: { name: string; day: number; done: boolean }[];
}

const FROM = -30, TO = 36;
const pos = (d: number) => ((Math.min(TO, Math.max(FROM, d)) - FROM) / (TO - FROM)) * 100;
const TICKS = [-28, -14, 14, 28];
const when = (d: number) => (d === 0 ? "today" : d === 1 ? "tomorrow" : d === -1 ? "yesterday" : d > 0 ? `in ${d} days` : `${-d} days ago`);

/** Every project on one time axis. Solid is the past, pale is what lies ahead, rings are stops. */
export function LineMap({ lines, onOpen, animate = true }: { lines: MapLine[]; onOpen?: (id: string) => void; animate?: boolean }) {
  const [tip, setTip] = useState<string | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  return (
    <div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 right-2 left-0 md:left-[212px]" aria-hidden>
          {TICKS.map((t) => <span key={t} className="absolute top-6 bottom-0 w-px bg-line" style={{ left: `${pos(t)}%` }}><span className={clsx("absolute -top-6 -translate-x-1/2 text-xs whitespace-nowrap text-muted", Math.abs(t) === 28 && "max-sm:hidden")}>{t < 0 ? `${-t / 7} wk ago` : `In ${t / 7} wk`}</span></span>)}
          <span className="absolute top-5 bottom-0 w-0.5 -translate-x-1/2 bg-signal" style={{ left: `${pos(0)}%` }}><span className="absolute -top-5.5 left-1/2 -translate-x-1/2 rounded-full bg-signal px-2 py-0.5 text-xs font-bold text-[#14203a]">Today</span></span>
        </div>
        <ul className="relative pt-7">
          {lines.map((l, i) => {
            const c = `var(--${l.color})`;
            const a = pos(l.start), b = pos(l.due), now = Math.min(b, Math.max(a, pos(0)));
            const dim = hot && hot !== l.id;
            return (
              <li key={l.id} className={clsx("group items-center py-2 transition-opacity duration-200 md:flex md:py-0", dim && "opacity-35")} onMouseEnter={() => setHot(l.id)} onMouseLeave={() => setHot(null)}>
                <div className="relative z-10 flex items-center gap-2 pr-4 md:w-[212px] md:shrink-0">
                  <ProjectStatusIcon status={l.status} />
                  {onOpen ? (
                    <button type="button" onClick={() => onOpen(l.id)} className="flex min-w-0 items-center gap-1 truncate rounded bg-surface text-left text-sm font-semibold hover:underline"><span className="truncate">{l.name}</span><ArrowUpRight size={14} className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden /></button>
                  ) : <span className="truncate bg-surface text-sm font-semibold">{l.name}</span>}
                  <span className="sr-only">{PROJECT_STATUS_NAME[l.status]}</span>
                  <span className="ml-auto bg-surface text-[13px] text-muted">{l.percent}%</span>
                </div>
                <div className="relative mr-2 h-9 flex-1 md:h-12">
                  <motion.span aria-hidden className="absolute top-1/2 h-2 origin-left -translate-y-1/2 rounded-full" style={{ left: `${a}%`, width: `${b - a}%`, background: `color-mix(in srgb, ${c} 30%, var(--surface))` }}
                    initial={animate ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }} />
                  <motion.span aria-hidden className="absolute top-1/2 h-2 origin-left -translate-y-1/2 rounded-full" style={{ left: `${a}%`, width: `${now - a}%`, background: c }}
                    initial={animate ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: [0.2, 0.8, 0.2, 1] }} />
                  {l.stops.map((s, j) => {
                    const late = !s.done && s.day < 0;
                    const key = `${l.id}-${j}`;
                    const p = pos(s.day);
                    const text = `${s.name}: ${s.done ? "reached" : late ? "late, was due" : "due"} ${when(s.day)}`;
                    return (
                      <span key={key} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${p}%`, zIndex: tip === key ? 20 : 1 }}>
                        <button type="button" aria-label={`${l.name}, ${text}`} onMouseEnter={() => setTip(key)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(key)} onBlur={() => setTip(null)} onClick={() => (onOpen ? onOpen(l.id) : setTip(key))}
                          className="grid size-7 place-items-center rounded-full">
                          <span className="size-[18px] rounded-full border-4 transition-transform duration-150 hover:scale-125" style={{ borderColor: late ? "var(--danger)" : c, background: s.done ? c : "var(--surface)" }} />
                        </button>
                        {tip === key && (
                          <span role="tooltip" className={clsx("absolute bottom-full z-30 mb-1 rounded-[8px] bg-ink px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-bg", p < 20 ? "left-0" : p > 78 ? "right-0" : "left-1/2 -translate-x-1/2")}>{text}</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
        <span className="flex items-center gap-2"><i className="size-3.5 rounded-full bg-muted" />Stop reached</span>
        <span className="flex items-center gap-2"><i className="size-3.5 rounded-full border-[3px] border-muted" />Stop ahead</span>
        <span className="flex items-center gap-2"><i className="size-3.5 rounded-full border-[3px] border-danger" />Stop missed</span>
      </div>
    </div>
  );
}
