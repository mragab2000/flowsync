import Link from "next/link";
import { HeroLines } from "@/components/site/line-art";
import { MiniBoard, ProductWindow, SearchLive, StopsLive, TeamsLive, WeekLive } from "@/components/site/live";
import { Accordion, Closing, LineStory, PlanCards } from "@/components/site/sections";
import { ButtonLink } from "@/components/ui";
import { FAQS, QUOTES } from "@/lib/content";
import { SITE } from "@/lib/site";

const ld = { "@context": "https://schema.org", "@type": "WebSite", name: "FlowSync", url: SITE.url, description: SITE.description };

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="relative overflow-hidden">
        <HeroLines className="pointer-events-none absolute top-14 left-[calc(50%+16vw)] h-px w-px max-lg:hidden" />
        <div className="wrap relative pt-14 pb-12 sm:pt-20 lg:pt-28 lg:pb-20">
          <h1 className="display max-w-[11ch] text-[clamp(52px,8.6vw,124px)]">Every project on one map</h1>
          <p className="mt-7 max-w-[31rem] text-lg leading-relaxed text-muted sm:text-xl ">{SITE.description}</p>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/app" variant="primary" size="lg">Open the app</ButtonLink><ButtonLink href="/features" size="lg" className="border-line-strong!">See the features</ButtonLink></div>
          <p className="mt-4 text-sm text-muted">No account needed. Your changes stay in this browser.</p>
        </div>
        <div aria-hidden className="relative h-40 lg:hidden"><HeroLines small className="absolute top-0 left-[38%] h-px w-px" /></div>
        <div className="wrap relative pb-24 sm:pb-32"><ProductWindow /></div>
      </section>

      <section className="wrap pb-24 sm:pb-32">
        <h2 className="heading max-w-[24ch] text-[34px] sm:text-[56px]">A list tells you what exists. <span className="text-muted">A line tells you where it is going.</span></h2>
        <div className="mt-20 sm:mt-28">
          <LineStory stops={[
            { title: "Agree on stops, not just deadlines", body: "Break a project into a few results with dates. When a stop is missed it turns red on the map, while there is still time to do something about it.", live: <StopsLive /> },
            { title: "Move work, and the map follows", body: "Drag cards across the board or change a status anywhere. Progress updates in every view at the same moment.", live: <MiniBoard compact /> },
            { title: "Change a date by moving it", body: "Deadlines, stops and tasks share one calendar. Drag a task to another day and every view follows.", live: <WeekLive /> },
            { title: "Find anything from the keyboard", body: "Press the slash key and type. Tasks, projects and people are all in one search, and so are the things you want to create.", live: <SearchLive />, link: ["/features", "All features"] },
          ]} />
        </div>
      </section>

      <section className="border-y bg-sunken py-20 sm:py-28"><div className="wrap"><h2 className="heading mb-10 max-w-2xl text-[36px] sm:text-[54px]">Built for teams that answer to a date</h2><TeamsLive /></div></section>

      <section className="wrap py-24 sm:py-32">
        <h2 className="heading text-[36px] sm:text-[54px]">On the map in ten minutes</h2>
        <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          <span aria-hidden className="absolute top-0 bottom-10 left-[11px] w-2 rounded-full bg-[var(--l2)] md:top-[9px] md:right-[30%] md:bottom-auto md:left-0 md:h-2 md:w-auto" />
          {[["Draw the line", "Name the project and pick a start and an end. That is already enough to see it next to the others."], ["Add the stops", "Two to five results the team should reach on the way, each with a date everyone can live with."], ["Fill in the work", "Add tasks, give each one an owner, and let the board and calendar arrange themselves."]].map(([t, b]) => (
            <li key={t} className="relative pl-12 md:pt-14 md:pl-0"><span aria-hidden className="absolute top-0 left-0 size-[30px] -translate-x-0 rounded-full border-[8px] border-[var(--l2)] bg-bg md:-top-0.5" /><h3 className="heading text-2xl">{t}</h3><p className="mt-2.5 max-w-sm text-[17px] leading-relaxed text-muted">{b}</p></li>
          ))}
        </ol>
      </section>

      <section className="border-t bg-surface py-24 sm:py-32"><div className="wrap"><h2 className="heading text-[36px] sm:text-[54px]">What it should feel like</h2><p className="mt-4 max-w-xl text-muted">Sample quotes written for this concept. The people and companies are fictional.</p>
        <div className="mt-14 grid gap-x-10 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
          <figure className="lg:row-span-2 lg:pr-10"><blockquote className="heading text-[30px] leading-[1.18]! sm:text-[42px]">“{QUOTES[0].quote}”</blockquote><figcaption className="mt-7 flex items-center gap-4"><i className="h-2 w-10 rounded-full" style={{ background: `var(--${QUOTES[0].color})` }} /><span><b className="block font-semibold">{QUOTES[0].name}</b><span className="text-sm text-muted">{QUOTES[0].role}</span></span></figcaption></figure>
          {QUOTES.slice(1).map((q) => <figure key={q.name}><blockquote className="text-[19px] leading-relaxed">“{q.quote}”</blockquote><figcaption className="mt-5 flex items-center gap-4"><i className="h-2 w-10 rounded-full" style={{ background: `var(--${q.color})` }} /><span><b className="block font-semibold">{q.name}</b><span className="text-sm text-muted">{q.role}</span></span></figcaption></figure>)}
        </div></div></section>

      <section className="border-t py-24 sm:py-32"><div className="wrap"><h2 className="heading mb-10 text-[36px] sm:text-[54px]">Start free, pay when it helps</h2><PlanCards /><p className="mt-6"><Link href="/pricing" className="font-semibold text-link hover:underline">Compare every detail</Link></p></div></section>

      <section className="border-t bg-surface py-24 sm:py-32"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]"><div><h2 className="heading text-[36px] sm:text-[54px]">Good questions</h2><p className="mt-4 text-muted">Something else on your mind? <Link href="/faq" className="font-semibold text-link hover:underline">Read the full FAQ</Link></p></div><Accordion items={[FAQS[0].items[0], FAQS[0].items[1], FAQS[1].items[0], FAQS[2].items[0], FAQS[3].items[0]]} /></div></section>
      <Closing />
    </>
  );
}
