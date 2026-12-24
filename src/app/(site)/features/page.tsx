import type { Metadata } from "next";
import Link from "next/link";
import { LineMap } from "@/components/line-map";
import { PageTitle } from "@/components/site/head";
import { MiniBoard, SearchLive, StopsLive, WeekLive } from "@/components/site/live";
import { Closing, LineStory } from "@/components/site/sections";
import { Track } from "@/components/marks";
import { SEED_LINES } from "@/lib/seed";

export const metadata: Metadata = { title: "Features", description: "Project lines, a drag-and-drop board, one calendar, team profiles and analytics. Every feature works in the app right now.", alternates: { canonical: "/features/" } };

const MORE = [
  ["Favourites", "Star a project and it stays in the sidebar."], ["Undo", "Deleted a task, a project or a person? Take it back."], ["Comments", "Keep the discussion next to the work it is about."],
  ["Access levels", "Owner, Admin, Member and Guest, each with a clear job."], ["Activity feed", "Every change, filtered by person or type."], ["Notifications", "Choose which events reach you and mute the rest."],
  ["Light and dark", "Follow your device or set it by hand."], ["Your own copy", "Download the whole workspace as one JSON file."], ["Shareable views", "Tasks and profiles have their own address."],
];
const KEYS = [["/", "Search everything"], ["N", "New task"], ["Space", "Pick up a card on the board"], ["Arrow keys", "Move the card or read a chart"], ["Esc", "Close or cancel"]];

export default function Features() {
  return (
    <>
      <PageTitle title="See the work. Then move it." body="Six ways to look at the same projects. Try them here, then open the app, where all of them work together." />
      <div className="wrap pb-16"><LineStory as="h2" color="l3" stops={[
        { id: "lines", title: "Project lines", body: "Each project runs from its start to its deadline, with today marked in yellow. Look across to follow one project, or down to see what is due in the same week.", live: <LineMap lines={SEED_LINES.slice(0, 5)} animate={false} />, link: ["/app", "See the map in the app"] },
        { id: "projects", title: "Projects with stops", body: "Create, edit, search and filter projects. Set a lead, a team, a deadline and up to six stops, then tick each stop as you reach it.", live: <StopsLive />, link: ["/app/projects", "Open projects"] },
        { id: "board", title: "Tasks and board", body: "Give tasks a priority, a due date, an owner and tags. Drag them between columns with a mouse, a finger or the keyboard.", live: <MiniBoard compact />, link: ["/app/board", "Open the board"] },
        { id: "calendar", title: "One calendar", body: "Tasks and stops side by side, for one project or all of them. Drag a task to a new day and undo it if you change your mind.", live: <WeekLive />, link: ["/app/calendar", "Open the calendar"] },
        { id: "analytics", title: "Analytics that answer something", body: "Are we finishing more than we start? Who has a lot on? Which project needs attention? Three questions, three charts, and a table for anyone who prefers numbers.", live: <div className="grid gap-6">{SEED_LINES.slice(0, 4).map((l) => <div key={l.id}><p className="mb-1.5 flex justify-between text-sm font-semibold">{l.name}<span className="">{l.percent}%</span></p><Track color={l.color} percent={l.percent} label={`${l.name} progress`} height={10} /></div>)}</div>, link: ["/app/analytics", "Open analytics"] },
        { id: "search", title: "Search and create", body: "One field for tasks, projects, people and pages. It opens with a single key from anywhere in the app.", live: <SearchLive /> },
      ]} /></div>
      <section className="border-t bg-surface py-20 sm:py-28"><div className="wrap grid gap-14 lg:grid-cols-[1.6fr_1fr]">
        <div><h2 className="heading text-[34px] sm:text-[46px]">And the small things</h2><dl className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">{MORE.map(([t, b]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="mt-1 text-[15px] text-muted">{b}</dd></div>)}</dl></div>
        <div><h2 className="heading text-[26px]">Keyboard</h2><dl className="mt-6 divide-y border-y">{KEYS.map(([k, d]) => <div key={k} className="flex items-center justify-between gap-4 py-3"><dt><kbd className="rounded-[7px] border border-b-2 bg-bg px-2.5 py-1 font-sans text-[13px] font-semibold">{k}</kbd></dt><dd className="text-right text-[15px] text-muted">{d}</dd></div>)}</dl><p className="mt-5 text-sm text-muted">Questions about how it works? <Link href="/faq" className="font-semibold text-link hover:underline">Read the FAQ</Link></p></div>
      </div></section>
      <Closing title="Try every feature now" />
    </>
  );
}
