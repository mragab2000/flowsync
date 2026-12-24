"use client";
import { CheckCheck, FolderPlus, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DAY, addDays, longDate, today } from "@/lib/date";
import { ME } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { LineMap } from "../line-map";
import { Button, EmptyState, Segmented } from "../ui";
import { toMapLines } from "./hooks";
import { ActivityItem, PageHead, Panel, TaskLine } from "./parts";

export function OverviewPage() {
  const { projects, tasks, members, activity } = useStore();
  const router = useRouter();
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const me = members.find((m) => m.id === ME)!;
  const t = today();
  const lines = useMemo(() => toMapLines([...projects].sort((a, b) => a.due.localeCompare(b.due)), tasks), [projects, tasks]);
  const open = tasks.filter((x) => x.status !== "done");
  const pool = open.filter((x) => scope === "all" || x.assigneeId === ME);
  const focus = [...pool].sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999")).slice(0, 6);
  const late = open.filter((x) => x.due && x.due < t).length;
  const week = open.filter((x) => x.due && x.due >= t && x.due <= addDays(t, 6)).length;
  const review = open.filter((x) => x.status === "review").length;
  const finished = tasks.filter((x) => x.completedAt && Date.now() - new Date(x.completedAt).getTime() < 7 * DAY).length;
  const hour = new Date().getHours();
  const facts: [number, string, string][] = [[late, late === 1 ? "task is late" : "tasks are late", "/app/tasks?due=late"], [week, "due in the next 7 days", "/app/tasks?due=week"], [review, "waiting for review", "/app/tasks?status=review"], [finished, "finished in the last 7 days", "/app/tasks?status=done"]];

  return (
    <>
      <PageHead title={`Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, ${me.name.split(" ")[0]}`} sub={longDate(t)}>
        <Button onClick={() => useUI.getState().openTaskForm({})}><Plus size={16} aria-hidden />New task</Button>
      </PageHead>

      <ul className="mb-5 grid grid-cols-2 overflow-hidden rounded-[14px] border bg-line gap-px xl:grid-cols-4">
        {facts.map(([n, label, href], i) => (
          <li key={label}><Link href={href} className="flex h-full items-baseline gap-2.5 bg-surface px-4 py-4 transition-colors hover:bg-sunken sm:px-5"><b className={`text-2xl font-bold tracking-tight ${i === 0 && n ? "text-danger" : ""}`}>{n}</b><span className="text-sm text-muted">{label}</span></Link></li>
        ))}
      </ul>

      <Panel title="Project lines" action={<Link href="/app/projects" className="text-[13px] font-semibold text-link hover:underline">All projects</Link>}>
        {lines.length ? <LineMap lines={lines} onOpen={(id) => router.push(`/app/projects/view?id=${id}`)} /> : (
          <EmptyState icon={FolderPlus} title="No lines on the map yet" body="Create a project and it appears here as a line with its stops." action={<Button variant="primary" onClick={() => useUI.getState().openProjectForm({})}>Create a project</Button>} />
        )}
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Next up" action={<Segmented id="scope" label="Whose tasks" value={scope} onChange={setScope} options={[{ value: "mine", label: "Mine" }, { value: "all", label: "Everyone" }]} />}>
          {focus.length ? <div className="-mx-2 grid">{focus.map((x) => <TaskLine key={x.id} task={x} />)}</div> : (
            <EmptyState icon={CheckCheck} title="Nothing waiting" body={scope === "mine" ? "You have no open tasks. Pick one up from the board." : "Every task in the workspace is finished."} action={<Button onClick={() => router.push("/app/board")}>Open the board</Button>} />
          )}
        </Panel>
        <Panel title="Latest activity" action={<Link href="/app/activity" className="text-[13px] font-semibold text-link hover:underline">See all</Link>}>
          {activity.length ? <ul className="grid gap-4">{activity.slice(0, 5).map((a) => <li key={a.id}><ActivityItem a={a} /></li>)}</ul> : <p className="text-sm text-muted">Changes show up here as people work.</p>}
        </Panel>
      </div>
    </>
  );
}
