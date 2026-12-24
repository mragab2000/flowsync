"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { POSTS, longDay, type Post } from "@/lib/content";
import { Button, Segmented } from "../ui";
import { CoverArt } from "./line-art";

export function PostCard({ p, big }: { p: Post; big?: boolean }) {
  return (
    <article className={big ? "group relative grid gap-7 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-12" : "group relative"}>
      <div className="overflow-hidden rounded-[16px]"><CoverArt seed={p.seed} className={`transition-transform duration-500 group-hover:scale-[1.03] ${big ? "h-64 sm:h-[340px]" : "h-48"}`} /></div>
      <div className={big ? "" : "mt-5"}><p className="text-sm text-muted">{p.topic}, {longDay(p.date)}</p><h2 className={`heading mt-2 ${big ? "text-[32px] sm:text-[42px]" : "text-[22px]"}`}><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-signal group-hover:decoration-4 group-hover:underline-offset-4">{p.title}</Link></h2><p className={`mt-2.5 text-muted ${big ? "text-lg" : ""}`}>{p.summary}</p></div>
    </article>
  );
}
export function BlogList() {
  const [topic, setTopic] = useState<"All" | Post["topic"]>("All");
  const [q, setQ] = useState("");
  const list = POSTS.filter((p) => (topic === "All" || p.topic === topic) && `${p.title} ${p.summary}`.toLowerCase().includes(q.trim().toLowerCase()));
  const plain = topic === "All" && !q.trim();
  return (
    <>
      <div className="mb-12 flex flex-wrap items-center gap-3"><Segmented id="topic" label="Topic" value={topic} onChange={setTopic} options={(["All", "Planning", "Teamwork", "Product"] as const).map((t) => ({ value: t, label: t }))} /><label className="relative w-full sm:ml-auto sm:w-64"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden /><input type="search" className="field pl-9!" placeholder="Search articles" aria-label="Search articles" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
      {list.length === 0 && <div className="py-10"><p className="text-lg">No article matches.</p><Button className="mt-4" onClick={() => { setQ(""); setTopic("All"); }}>Show all articles</Button></div>}
      {plain && <div className="mb-16"><PostCard p={list[0]} big /></div>}
      <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{(plain ? list.slice(1) : list).map((p) => <PostCard key={p.slug} p={p} />)}</div>
    </>
  );
}
