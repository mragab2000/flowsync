"use client";
import { Search } from "lucide-react";
import { useState } from "react";
import { FAQS } from "@/lib/content";
import { Button } from "../ui";
import { Accordion } from "./sections";

export function FaqList() {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const groups = FAQS.map((g) => ({ ...g, items: g.items.filter((i) => !s || `${i.q} ${i.a}`.toLowerCase().includes(s)) })).filter((g) => g.items.length);
  return (
    <>
      <label className="relative mb-14 block max-w-xl"><Search size={19} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search questions" placeholder="Search questions" className="field h-13 rounded-[13px]! pl-12! text-base!" /></label>
      <p className="sr-only" role="status">{groups.reduce((n, g) => n + g.items.length, 0)} questions shown</p>
      {groups.length === 0 ? <div className="pb-10"><p className="text-lg">Nothing about “{q}” yet.</p><Button className="mt-4" onClick={() => setQ("")}>Show every question</Button></div> : groups.map((g) => <section key={g.group} className="mb-16 grid gap-6 lg:grid-cols-[1fr_2.2fr]"><h2 className="heading text-2xl">{g.group}</h2><Accordion items={g.items} /></section>)}
    </>
  );
}
