"use client";
import clsx from "clsx";
import { AtSign, BellOff, CalendarClock, CheckCheck, History, Mail, MailOpen, MessageSquare, TrainFront, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ago, dueLabel, longDate, toISO, today } from "@/lib/date";
import { useStore } from "@/lib/store";
import type { Activity, Notice } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { Avatar, Button, EmptyState, FilterMenu, IconButton, Segmented } from "../ui";
import { ActivityItem, PageHead } from "./parts";

const ICON = { assigned: AtSign, comment: MessageSquare, deadline: CalendarClock, project: TrainFront, team: Users };

export function NotificationsPage() {
  const { notices, readNotice, readAll, removeNotice, restore } = useStore();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const list = notices.filter((n) => tab === "all" || !n.read);
  const unread = notices.filter((n) => !n.read).length;
  const remove = (n: Notice) => { const s = removeNotice(n.id); useUI.getState().toast("Notification removed", { label: "Undo", run: () => restore(s) }); };
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Notifications" sub={unread ? `${unread} unread` : "You are all caught up"}><Button onClick={readAll} disabled={!unread}><CheckCheck size={16} aria-hidden />Mark all as read</Button></PageHead>
      <div className="mb-4 flex items-center justify-between"><Segmented id="ntab" label="Show" value={tab} onChange={setTab} options={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }]} /><Link href="/app/settings" className="text-[13px] font-semibold text-link hover:underline">Choose what you get</Link></div>
      <div className="panel">
        {list.length === 0 ? <EmptyState icon={BellOff} title={tab === "unread" ? "Nothing unread" : "No notifications"} body="New assignments, status changes and team updates arrive here." /> : (
          <ul className="divide-y">{list.map((n) => { const Icon = ICON[n.kind]; return (
            <li key={n.id} className="flex items-start gap-3 p-4 sm:gap-4 sm:p-5"><span className={clsx("grid size-9 shrink-0 place-items-center rounded-full", n.read ? "bg-sunken text-muted" : "bg-signal text-[#14203a]")}><Icon size={17} aria-hidden /></span>
              <Link href={n.href} onClick={() => readNotice(n.id)} className="min-w-0 flex-1 hover:underline"><span className={clsx("block text-sm", n.read ? "font-medium" : "font-bold")}>{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span><span className="mt-0.5 block text-sm text-muted">{n.body}</span><span className="mt-1 block text-[13px] text-muted">{ago(n.at)}</span></Link>
              <span className="flex"><IconButton label={n.read ? "Mark as unread" : "Mark as read"} icon={n.read ? Mail : MailOpen} size={16} onClick={() => readNotice(n.id, !n.read)} /><IconButton label="Remove notification" icon={Trash2} size={16} onClick={() => remove(n)} /></span></li>
          ); })}</ul>
        )}
      </div>
    </div>
  );
}

export function ActivityPage() {
  const { activity, members } = useStore();
  const [kind, setKind] = useState("all");
  const [who, setWho] = useState("all");
  const [n, setN] = useState(25);
  const list = activity.filter((a) => (kind === "all" || a.kind === kind) && (who === "all" || a.actorId === who));
  const groups = new Map<string, Activity[]>();
  list.slice(0, n).forEach((a) => { const d = toISO(new Date(a.at)); groups.set(d, [...(groups.get(d) ?? []), a]); });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title="Activity" sub="Everything that changed, newest first" />
      <div className="mb-5 flex flex-wrap gap-2">
        <FilterMenu label="Type" value={kind} onChange={setKind} options={[{ value: "all", label: "Every type" }, { value: "task", label: "Tasks" }, { value: "project", label: "Projects" }, { value: "comment", label: "Comments" }, { value: "team", label: "Team" }]} />
        <FilterMenu label="Person" value={who} onChange={setWho} options={[{ value: "all", label: "Anyone" }, ...members.map((m) => ({ value: m.id, label: m.name, icon: <Avatar member={m} size={20} /> }))]} />
      </div>
      {list.length === 0 ? <div className="panel"><EmptyState icon={History} title="Nothing here yet" body="Try another filter, or change something and come back." action={<Button onClick={() => { setKind("all"); setWho("all"); }}>Clear filters</Button>} /></div> : [...groups].map(([d, l]) => (
        <section key={d} className="mb-7"><h2 className="mb-3 text-sm font-semibold">{d === today() ? "Today" : dueLabel(d) === "Yesterday" ? "Yesterday" : longDate(d)}</h2><ul className="panel grid gap-5 p-5">{l.map((a) => <li key={a.id}><ActivityItem a={a} /></li>)}</ul></section>
      ))}
      {list.length > n && <Button onClick={() => setN(n + 25)}>Show older</Button>}
    </div>
  );
}
