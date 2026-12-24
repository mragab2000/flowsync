import type { Metadata } from "next";
import { PageTitle } from "@/components/site/head";
import { CoverArt } from "@/components/site/line-art";
import { Closing } from "@/components/site/sections";

export const metadata: Metadata = { title: "About", description: "Why FlowSync draws projects as lines, what we believe about teamwork, and how this concept was made.", alternates: { canonical: "/about/" } };
const BELIEFS = [
  ["l1", "Show, then tell", "People should understand the state of a project before they read a single word about it."],
  ["l2", "Late is information", "A missed stop is not a verdict. It is the earliest moment someone can help."],
  ["l3", "One place for a date", "When a deadline lives in three tools, it is wrong in two of them."],
  ["l4", "Quiet by default", "A tool about focus should not interrupt it. You choose what reaches you."],
];
export default function About() {
  return (
    <>
      <PageTitle title="Work has a direction" body="FlowSync starts from a simple idea: most project tools are very good at storing work and not very good at showing where it is heading." />
      <div className="wrap"><CoverArt seed={4} className="h-56 rounded-[20px] sm:h-80" /></div>
      <section className="wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr]"><h2 className="heading text-[34px] sm:text-[46px]">The idea came from a map</h2>
        <div className="grid max-w-[62ch] gap-5 text-[18px] leading-relaxed"><p>A transit map leaves out nearly everything about a city. No streets, no buildings, no true distances. And yet it answers the only questions a traveller has: where am I, what comes next, and when do I get there?</p><p>Projects raise the same three questions. So in FlowSync every project is a line. It has a start, a few stops and an end. You can see all of them together, find where you are today, and notice what is about to be late.</p><p>Tasks, boards and calendars are still there, because people need them to do the work. They just sit one level below the picture everyone shares.</p></div></section>
      <section className="border-y bg-surface py-20 sm:py-28"><div className="wrap"><h2 className="heading text-[34px] sm:text-[46px]">What we hold on to</h2><ul className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2">{BELIEFS.map(([c, t, b]) => <li key={t}><span aria-hidden className="relative mb-5 block h-2 w-28 rounded-full" style={{ background: `var(--${c})` }}><i className="absolute top-1/2 right-0 size-5 -translate-y-1/2 rounded-full border-[5px] bg-surface" style={{ borderColor: `var(--${c})` }} /></span><h3 className="heading text-2xl">{t}</h3><p className="mt-2 max-w-md text-[17px] leading-relaxed text-muted">{b}</p></li>)}</ul></div></section>
      <section className="wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr]"><h2 className="heading text-[34px] sm:text-[46px]">What this is, plainly</h2>
        <div className="grid max-w-[62ch] gap-5 text-[17px] leading-relaxed text-muted"><p>FlowSync is a product concept designed and built by Mahmoud Ragab, a full-stack engineer. It is a complete interface, not a company: there are no customers, no payments and no server behind it.</p><p>Everything you do in the app is saved in your own browser. The team called Northlight, its projects and its history are sample data, made up to feel like a real workspace on an ordinary Thursday.</p><p>It is built with Next.js, TypeScript, Tailwind CSS and Framer Motion, and it runs as static files on any web host.</p></div></section>
      <Closing title="Take a look around" />
    </>
  );
}
