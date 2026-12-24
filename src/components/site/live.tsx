"use client";
import clsx from "clsx";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Check, KanbanSquare, Map as MapIcon, RotateCcw, Search, Users } from "lucide-react";
import { useState } from "react";
import { MEMBERS, SEED_LINES } from "@/lib/seed";
import { STATUS_NAME } from "@/lib/store";
import type { LineColor, Priority, TaskStatus } from "@/lib/types";
import { LineMap } from "../line-map";
import { Logo, PriorityMark, StatusIcon } from "../marks";
import { Avatar, Segmented } from "../ui";

const who = (id: string) => MEMBERS.find((m) => m.id === id)!;

/* ---------- Product window ---------- */
export function ProductWindow() {
  const [tab, setTab] = useState<"map" | "board" | "team">("map");
  return (
    <div className="overflow-hidden rounded-[20px] border bg-surface shadow-panel">
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-6"><Logo size={24} /><span className="text-sm font-semibold max-sm:sr-only">Northlight</span>
        <span className="ml-auto"><Segmented id="hero" label="Preview" value={tab} onChange={setTab} options={[{ value: "map", label: "Lines", icon: MapIcon }, { value: "board", label: "Board", icon: KanbanSquare }, { value: "team", label: "Team", icon: Users }]} /></span></div>
      <div className="p-4 sm:p-7 md:min-h-[430px]">
        {tab === "map" && <LineMap lines={SEED_LINES} />}
        {tab === "board" && <MiniBoard />}
        {tab === "team" && <MiniTeam />}
      </div>
    </div>
  );
}

const CARDS: { id: string; t: string; c: LineColor; p: Priority; w: string; s: TaskStatus }[] = [
  { id: "a", t: "Set up redirects for old addresses", c: "l2", p: "urgent", w: "tomas", s: "todo" },
  { id: "b", t: "Test the beta on ten low-memory phones", c: "l1", p: "high", w: "aiko", s: "todo" },
  { id: "c", t: "Prototype the first-project guide", c: "l3", p: "high", w: "priya", s: "doing" },
  { id: "d", t: "Add share links to project pages", c: "l1", p: "medium", w: "tomas", s: "doing" },
  { id: "e", t: "Collect product screenshots", c: "l2", p: "high", w: "priya", s: "review" },
  { id: "f", t: "Agree the tagging model", c: "l4", p: "medium", w: "elena", s: "done" },
];
const ORDER: TaskStatus[] = ["todo", "doing", "review", "done"];

export function MiniBoard({ compact }: { compact?: boolean }) {
  const [cards, setCards] = useState(CARDS);
  const cols = compact ? ORDER.slice(1) : ORDER;
  const next = (id: string) => setCards((cs) => { const c = cs.find((x) => x.id === id)!; const n = cols[(cols.indexOf(c.s) + 1) % cols.length]; return [...cs.filter((x) => x.id !== id), { ...c, s: n }]; });
  return (
    <LayoutGroup>
      <p className="mb-3 flex items-center justify-between gap-3 text-[13px] text-muted">Select a card to move it along.<button type="button" onClick={() => setCards(CARDS)} className="flex items-center gap-1.5 font-semibold text-ink hover:underline"><RotateCcw size={13} aria-hidden />Start over</button></p>
      <div className={clsx("grid gap-2.5", compact ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4")}>
        {cols.map((s) => (
          <section key={s} aria-label={STATUS_NAME[s]} className="rounded-[13px] bg-sunken p-2">
            <p className="flex items-center gap-2 px-1.5 py-1.5 text-[13px] font-semibold"><StatusIcon status={s} size={15} />{STATUS_NAME[s]}<span className="font-normal text-muted">{cards.filter((c) => c.s === s).length}</span></p>
            <div className="grid min-h-16 content-start gap-2 sm:min-h-52">{cards.filter((c) => c.s === s).map((c) => (
              <motion.button layoutId={`card-${compact ? "c" : "h"}-${c.id}`} key={c.id} type="button" onClick={() => next(c.id)} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="rounded-[10px] border bg-raised p-3 text-left hover:border-line-strong">
                <span className="mb-1.5 flex items-center justify-between"><i className="h-1.5 w-5 rounded-full" style={{ background: `var(--${c.c})` }} /><PriorityMark priority={c.p} /></span>
                <span className="flex items-end justify-between gap-2"><span className="text-[13px] leading-snug font-semibold">{c.t}</span><Avatar member={who(c.w)} size={22} /></span>
              </motion.button>
            ))}</div>
          </section>
        ))}
      </div>
    </LayoutGroup>
  );
}

function MiniTeam() {
  const [pick, setPick] = useState("priya");
  const load: Record<string, number> = { salma: 3, jonas: 2, priya: 3, tomas: 4, aiko: 2, daniel: 4 };
  const lines = SEED_LINES.filter((l) => l.status !== "done");
  const on: Record<string, string[]> = { salma: ["mobile", "website", "onboarding", "campaign"], jonas: ["mobile"], priya: ["mobile", "website", "onboarding", "campaign"], tomas: ["mobile", "website", "onboarding"], aiko: ["mobile"], daniel: ["website", "campaign"] };
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
      <ul className="grid gap-1">{Object.keys(load).map((id) => (
        <li key={id}><button type="button" aria-pressed={pick === id} onClick={() => setPick(id)} className={clsx("flex w-full items-center gap-3 rounded-[10px] p-2.5 text-left", pick === id ? "bg-sunken" : "hover:bg-sunken/60")}><Avatar member={who(id)} size={36} /><span className="min-w-0"><b className="block text-sm font-semibold">{who(id).name}</b><span className="block truncate text-[13px] text-muted">{who(id).title}</span></span><span className="ml-auto text-[13px] whitespace-nowrap text-muted">{load[id]} open</span></button></li>
      ))}</ul>
      <div><p className="heading text-lg">{who(pick).name.split(" ")[0]} works on {on[pick].length === 1 ? "one line" : `${["", "", "two", "three", "four"][on[pick].length]} lines`}</p>
        <ul className="mt-5 grid gap-5">{lines.map((l) => { const yes = on[pick].includes(l.id); return <li key={l.id} className={clsx("transition-opacity duration-300", !yes && "opacity-25")}><p className="mb-2 text-sm font-medium">{l.name}{!yes && <span className="sr-only"> (not on this project)</span>}</p><span className="block h-2 rounded-full" style={{ background: `var(--${l.color})` }} /></li>; })}</ul></div>
    </div>
  );
}

/* ---------- Stops you can tick ---------- */
export function StopsLive() {
  const names = ["Brief agreed", "First version", "Tested", "Launch"];
  const [n, setN] = useState(2);
  return (
    <div>
      <div className="flex items-baseline justify-between"><p className="font-semibold">Partner portal</p><p className="text-sm text-muted" role="status">{n === 4 ? "Every stop reached" : `Next: ${names[n]}`}</p></div>
      <div className="relative mt-9 mb-2">
        <div className="absolute top-[13px] right-[12.5%] left-[12.5%] h-2 rounded-full" style={{ background: "color-mix(in srgb, var(--l3) 26%, var(--surface))" }}><motion.div className="h-full rounded-full bg-[var(--l3)]" initial={false} animate={{ width: `${Math.max(0, ((n - 1) / 3) * 100)}%` }} transition={{ type: "spring", stiffness: 160, damping: 24 }} /></div>
        <ol className="relative grid grid-cols-4">{names.map((s, i) => { const on = i < n; return (
          <li key={s} className="flex flex-col items-center text-center"><button type="button" role="checkbox" aria-checked={on} aria-label={s} onClick={() => setN(on && i === n - 1 ? i : i + 1)} className="grid size-[34px] place-items-center rounded-full border-[6px] border-[var(--l3)] text-white transition-transform hover:scale-110" style={{ background: on ? "var(--l3)" : "var(--surface)" }}>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={16} strokeWidth={3.5} aria-hidden /></motion.span>}</button><span className="mt-2.5 text-[13px] font-medium">{s}</span></li>
        ); })}</ol>
      </div>
      <p className="mt-6 text-center text-[13px] text-muted">Select a stop to reach it.</p>
    </div>
  );
}

/* ---------- Calendar strip ---------- */
export function WeekLive() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const [at, setAt] = useState(1);
  return (
    <div>
      <p className="mb-3 text-[13px] text-muted">Choose a day to move the review.</p>
      <div className="grid grid-cols-5 gap-1.5">{days.map((d, i) => (
        <button key={d} type="button" aria-label={`Move the review to ${d}`} aria-pressed={at === i} onClick={() => setAt(i)} className="flex h-44 min-w-0 flex-col gap-1.5 rounded-[11px] bg-sunken p-1.5 text-left transition-colors hover:bg-line">
          <span className="px-1 pt-1 text-[13px] font-semibold">{d}</span>
          {i === 0 && <span className="truncate rounded-[6px] px-1.5 py-1 text-xs font-medium" style={{ background: "color-mix(in srgb, var(--l1) 20%, var(--surface))" }}>Sync tests</span>}
          {i === 3 && <span className="truncate rounded-[6px] px-1.5 py-1 text-xs font-medium" style={{ background: "color-mix(in srgb, var(--l2) 20%, var(--surface))" }}>Proofread</span>}
          {at === i && <motion.span layoutId="week-chip" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="truncate rounded-[6px] bg-signal px-1.5 py-1 text-xs font-bold text-[#14203a]">Review</motion.span>}
        </button>
      ))}</div>
    </div>
  );
}

/* ---------- Search ---------- */
const FIND = [["Rewrite the pricing page comparison", "WEB-1"], ["Rebuild the home screen around today's work", "MOB-2"], ["Set up redirects for old addresses", "WEB-4"], ["Prototype the first-project guide", "ONB-1"], ["Draft the campaign brief", "CMP-1"], ["Write release notes for beta testers", "MOB-4"]];
export function SearchLive() {
  const [q, setQ] = useState("re");
  const r = FIND.filter((f) => f.join(" ").toLowerCase().includes(q.trim().toLowerCase())).slice(0, 4);
  return (
    <div className="min-h-[250px]">
      <label className="flex items-center gap-3 border-b pb-2"><Search size={18} className="text-muted" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Try the search" placeholder="Try pricing, or MOB" className="h-10 w-full bg-transparent text-base outline-none placeholder:text-muted" /></label>
      <ul className="mt-2">{r.map(([t, k]) => <motion.li layout key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-11 items-center gap-3 text-sm font-medium"><StatusIcon status="doing" /><span className="truncate">{t}</span><span className="ml-auto text-[13px] font-normal text-muted">{k}</span></motion.li>)}{r.length === 0 && <li className="py-8 text-center text-sm text-muted">Nothing matches. Try "pricing".</li>}</ul>
    </div>
  );
}

/* ---------- Who it is for ---------- */
const TEAMS = [
  { id: "startups", label: "Startups", title: "Move fast without losing the thread", points: ["See the whole company's work on one screen", "Add a project in under a minute", "Spot the late stop before your investors do"], lines: [["First release", "l1", 82], ["Hiring", "l5", 46], ["Fundraising", "l4", 64]] },
  { id: "agencies", label: "Agencies", title: "Every client on one map", points: ["Give each client project its own line", "Find the week where three handovers collide", "Invite clients to the one project they should see"], lines: [["Atelier Nord rebrand", "l2", 71], ["Harbour campaign", "l3", 38], ["Museum website", "l6", 90]] },
  { id: "freelancers", label: "Freelancers", title: "Look organised, because you are", points: ["Show clients where things stand in one picture", "Keep your week visible next to your deadlines", "Start on the Free plan and stay there"], lines: [["Brand film", "l5", 58], ["Podcast series", "l1", 33]] },
  { id: "businesses", label: "Businesses", title: "Fewer status meetings, better questions", points: ["Compare teams without asking for reports", "Give the right people the right access", "Follow every change in one activity feed"], lines: [["Finance system", "l3", 76], ["New offices", "l4", 52], ["Safety training", "l1", 88], ["Supplier review", "l2", 24]] },
] as const;
export function TeamsLive() {
  const [id, setId] = useState<(typeof TEAMS)[number]["id"]>("startups");
  const t = TEAMS.find((x) => x.id === id)!;
  return (
    <div>
      <div role="tablist" aria-label="Who FlowSync is for" className="scroll-thin -mx-5 flex gap-1 overflow-x-auto px-5 pb-1" onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; const i = (TEAMS.findIndex((x) => x.id === id) + d + 4) % 4; setId(TEAMS[i].id); (e.currentTarget.children[i] as HTMLElement).focus(); }}>
        {TEAMS.map((x) => <button key={x.id} id={`tab-${x.id}`} role="tab" type="button" aria-selected={x.id === id} aria-controls="team-panel" tabIndex={x.id === id ? 0 : -1} onClick={() => setId(x.id)} className={clsx("heading relative shrink-0 rounded-[10px] px-4 py-3 text-xl sm:text-2xl", x.id === id ? "text-ink" : "text-muted hover:text-ink")}>{x.label}{x.id === id && <motion.span layoutId="team-tab" className="absolute inset-x-4 bottom-1 h-1 rounded-full bg-signal" />}</button>)}
      </div>
      <div id="team-panel" role="tabpanel" aria-labelledby={`tab-${id}`} className="panel mt-4 grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2">
        <motion.div key={id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}><h3 className="heading text-3xl sm:text-4xl">{t.title}</h3><ul className="mt-6 grid gap-3.5">{t.points.map((p) => <li key={p} className="flex gap-3 text-[17px]"><ArrowRight size={20} className="mt-0.5 shrink-0 text-muted" aria-hidden />{p}</li>)}</ul></motion.div>
        <ul className="grid gap-7">{t.lines.map(([n, c, w], i) => (
          <li key={id + n}><p className="mb-2.5 text-[15px] font-semibold">{n}</p><div className="relative h-3 rounded-full" style={{ background: `color-mix(in srgb, var(--${c}) 26%, var(--surface))` }}><motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: `var(--${c})` }} initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ duration: 0.7, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }} />{[30, 62, 97].map((s) => <i key={s} className="absolute top-1/2 size-6 -translate-1/2 rounded-full border-[6px]" style={{ left: `${s}%`, borderColor: `var(--${c})`, background: s <= w ? `var(--${c})` : "var(--surface)" }} />)}</div></li>
        ))}</ul>
      </div>
    </div>
  );
}
