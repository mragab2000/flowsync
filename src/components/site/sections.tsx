"use client";
import clsx from "clsx";
import { motion, useScroll, useSpring } from "framer-motion";
import { Check, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { COMPARE, PLANS } from "@/lib/plans";
import { loadWorkspace, useStore } from "@/lib/store";
import type { LineColor, PlanId } from "@/lib/types";
import { Button, ButtonLink, Dialog, Segmented } from "../ui";

/** Sections threaded on one line that fills as you scroll. */
export function LineStory({ stops, color = "l1", as: H = "h3" }: { as?: "h2" | "h3"; stops: { id?: string; title: string; body: string; live: ReactNode; link?: [string, string] }[]; color?: LineColor }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.62", "end 0.62"] });
  const y = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const c = `var(--${color})`;
  return (
    <div ref={ref} className="relative">
      <div aria-hidden className="absolute top-3 bottom-0 left-[9px] w-2 rounded-full" style={{ background: `color-mix(in srgb, ${c} 22%, var(--bg))` }}><motion.div className="h-full w-full origin-top rounded-full" style={{ background: c, scaleY: y }} /></div>
      {stops.map((s) => (
        <section key={s.title} id={s.id} className="relative scroll-mt-28 pb-20 pl-12 last:pb-4 sm:pl-20 lg:grid lg:grid-cols-[1fr_1.25fr] lg:items-start lg:gap-16 lg:pb-28">
          <span aria-hidden className="absolute top-1 left-0 size-[26px] rounded-full border-[7px] bg-bg" style={{ borderColor: c }} />
          <div className="lg:sticky lg:top-32"><H className="heading text-[30px] sm:text-[40px]">{s.title}</H><p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted">{s.body}</p>{s.link && <Link href={s.link[0]} className="mt-5 inline-block font-semibold text-link hover:underline">{s.link[1]}</Link>}</div>
          <div className="panel mt-7 p-5 shadow-panel sm:p-7 lg:mt-0">{s.live}</div>
        </section>
      ))}
    </div>
  );
}

export function PlanCards({ headingLevel: H = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const router = useRouter();
  const { prefs, setPrefs } = useStore();
  const [ready, setReady] = useState(false);
  const [picked, setPicked] = useState<PlanId | null>(null);
  useEffect(() => { loadWorkspace().then(() => setReady(true)); }, []);
  const billing = ready ? prefs.billing : "yearly";
  const plan = PLANS.find((p) => p.id === (picked ?? "pro"))!;
  const people = 6;
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center gap-4"><Segmented id="billing" label="Billing period" value={billing} onChange={(b) => setPrefs({ billing: b })} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} /><p className="text-sm text-muted">{billing === "yearly" ? "Paid once a year. Pro costs 25% less than monthly." : "Paid every month. Cancel whenever you like."}</p></div>
      <div className="grid gap-4 lg:grid-cols-3">{PLANS.map((p) => {
        const current = ready && prefs.plan === p.id, main = p.id === "pro";
        return (
          <article key={p.id} className={clsx("flex flex-col rounded-[18px] border p-6 sm:p-7", main ? "border-transparent bg-[#14203a] text-white dark:bg-raised" : "bg-surface")}>
            <H className="heading text-2xl">{p.name}</H><p className={clsx("mt-1.5 min-h-12 text-[15px]", main ? "text-[#b9c4da]" : "text-muted")}>{p.pitch}</p>
            <p className="mt-5 flex items-baseline gap-2"><motion.span key={billing} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="display text-[56px]">${billing === "yearly" ? p.yearly : p.monthly}</motion.span><span className={clsx("text-sm", main ? "text-[#b9c4da]" : "text-muted")}>{p.monthly ? "per person, per month" : "for ever"}</span></p>
            <Button variant={main ? "primary" : "secondary"} size="lg" className={clsx("mt-6 w-full disabled:opacity-100", current ? (main ? "border border-[#5a6a8c]! bg-transparent! text-white!" : "border-transparent! bg-sunken! text-muted!") : !main && "border-line-strong!")} disabled={current} onClick={() => { setPrefs({ plan: p.id }); setPicked(p.id); }}>{current ? "Your current plan" : `Choose ${p.name}`}</Button>
            <ul className="mt-7 grid gap-3 text-[15px]">{p.includes.map((i) => <li key={i} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0" aria-hidden />{i}</li>)}</ul>
          </article>
        );
      })}</div>
      <p className="mt-5 text-sm text-muted">Prices are part of the concept. There is no payment step and you will not be charged.</p>
      <Dialog open={picked !== null} onClose={() => setPicked(null)} title={`You are on ${plan.name}`} description="Saved in this browser. You can change it here or see it in Settings." footer={<><Button onClick={() => setPicked(null)}>Keep comparing</Button><Button variant="primary" onClick={() => { setPicked(null); router.push("/app"); }}>Open the app</Button></>}>
        <dl className="grid gap-3 rounded-[12px] bg-sunken p-4 text-sm"><div className="flex justify-between"><dt className="text-muted">Plan</dt><dd className="font-semibold">{plan.name}, billed {billing}</dd></div>
          {plan.monthly > 0 && <div className="flex justify-between"><dt className="text-muted">Example for {people} people</dt><dd className="font-semibold">{billing === "yearly" ? `$${plan.yearly * people * 12} per year` : `$${plan.monthly * people} per month`}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Due today</dt><dd className="font-semibold">Nothing, this is a concept</dd></div></dl>
      </Dialog>
    </div>
  );
}

export function CompareTable() {
  const cell = (v: string | boolean) => (v === true ? <><Check size={18} className="text-ok" aria-hidden /><span className="sr-only">Included</span></> : v === false ? <><Minus size={18} className="text-line-strong" aria-hidden /><span className="sr-only">Not included</span></> : v);
  return (
    <div className="panel scroll-thin relative overflow-x-auto" tabIndex={0} role="region" aria-label="Plan comparison">
      <table className="w-full min-w-[720px] table-fixed text-left text-[15px]"><thead><tr className="border-b"><th scope="col" className="w-[34%] p-5 font-normal text-muted">Compare plans</th>{PLANS.map((p) => <th key={p.id} scope="col" className="heading p-5 text-lg">{p.name}</th>)}</tr></thead>
        {COMPARE.map((g) => <tbody key={g.group}><tr><th scope="colgroup" colSpan={4} className="px-5 pt-7 pb-2 text-sm font-semibold">{g.group}</th></tr>{g.rows.map(([l, ...v]) => <tr key={l} className="border-t"><th scope="row" className="px-5 py-3.5 font-medium">{l}</th>{v.map((x, i) => <td key={i} className="px-5 py-3.5 text-muted">{cell(x)}</td>)}</tr>)}</tbody>)}
      </table>
    </div>
  );
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return <div className="divide-y border-y">{items.map((f) => (
    <details key={f.q} className="group"><summary className="flex list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">{f.q}<Plus size={20} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-45" aria-hidden /></summary><p className="max-w-[65ch] pb-6 leading-relaxed text-muted">{f.a}</p></details>
  ))}</div>;
}

export function Closing({ title = "Put your next project on the map", body = "The sample workspace is ready. No account, no set-up." }: { title?: string; body?: string }) {
  return (
    <section className="relative overflow-hidden bg-signal text-[#14203a]">
      <svg aria-hidden viewBox="0 0 1440 420" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 size-full"><g fill="none" stroke="#14203a" strokeWidth="13" opacity=".12"><path d="M860 -20v90l150 150h460" /><path d="M900 -20v74l138 138h432" /><path d="M940 -20v58l126 126h404" /><path d="M700 440v-70l84-84h690" /></g><g fill="#ffc72c" stroke="#14203a" strokeWidth="8"><circle cx="1210" cy="220" r="14" /><circle cx="1330" cy="286" r="14" /></g></svg>
      <div className="wrap relative py-24 sm:py-32"><h2 className="display max-w-3xl text-[44px] sm:text-[76px]">{title}</h2><p className="mt-5 text-lg font-medium">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/app" className="inline-flex h-13 items-center rounded-[13px] bg-[#14203a] px-6 font-semibold text-white transition-colors hover:bg-[#22325a]">Open the app</Link><Link href="/pricing" className="inline-flex h-13 items-center rounded-[13px] border-2 border-[#14203a] px-6 font-semibold transition-colors hover:bg-[#14203a] hover:text-white">See pricing</Link></div></div>
    </section>
  );
}
export { ButtonLink };
