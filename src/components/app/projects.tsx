"use client";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, FolderPlus, LayoutGrid, List, MoreHorizontal, Pencil, Plus, Search, SearchX, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { dueText, shortDate } from "@/lib/date";
import { PROJECT_STATUS_NAME, projectProgress, useStore } from "@/lib/store";
import type { Project, ProjectStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { ProjectStatusIcon, ProjectStatusLabel, Track } from "../marks";
import { Avatar, AvatarStack, Button, EmptyState, FilterMenu, Menu, Segmented } from "../ui";
import { PageHead } from "./parts";

export function StarButton({ id, name }: { id: string; name: string }) {
  const { favorites, toggleFavorite } = useStore();
  const on = favorites.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${name} ${on ? "from" : "to"} favourites`} onClick={() => toggleFavorite(id)} className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-sunken hover:text-ink">
      <motion.span key={String(on)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}><Star size={18} className={on ? "fill-signal text-[#b07d00] dark:text-signal" : ""} aria-hidden /></motion.span>
    </button>
  );
}

export function StatusMenu({ project }: { project: Project }) {
  const update = useStore((s) => s.updateProject);
  return (
    <Menu label={`Status of ${project.name}: ${PROJECT_STATUS_NAME[project.status]}. Change`} className="-ml-2 inline-flex h-8 items-center rounded-[8px] px-2 hover:bg-sunken" trigger={<ProjectStatusLabel status={project.status} />}
      items={(Object.keys(PROJECT_STATUS_NAME) as ProjectStatus[]).map((s) => ({ label: PROJECT_STATUS_NAME[s], icon: <ProjectStatusIcon status={s} />, checked: s === project.status, onSelect: () => update(project.id, { status: s }) }))} />
  );
}

export function useProjectActions(after?: () => void) {
  return (p: Project) => {
    const { tasks, deleteProject, addProject, restore } = useStore.getState();
    const ui = useUI.getState();
    const n = tasks.filter((t) => t.projectId === p.id).length;
    return [
      { label: "Edit project", icon: <Pencil size={16} />, onSelect: () => ui.openProjectForm({ id: p.id }) },
      { label: "Duplicate without tasks", icon: <Copy size={16} />, onSelect: () => { const { id: _id, key: _key, ...rest } = p; addProject({ ...rest, name: `${p.name} copy`.slice(0, 60), status: "planned", milestones: p.milestones.map((m) => ({ ...m, done: false })) }); ui.toast("Project duplicated"); } },
      { label: "Delete project", icon: <Trash2 size={16} />, danger: true, onSelect: () => ui.ask({ title: `Delete ${p.name}?`, body: n ? `Its ${n} task${n > 1 ? "s" : ""} will be deleted too.` : "It has no tasks.", confirm: "Delete project", run: () => { after?.(); const snap = deleteProject(p.id); ui.toast("Project deleted", { label: "Undo", run: () => restore(snap) }); } }) },
    ];
  };
}

export function ProjectsPage() {
  const { projects, tasks, members, favorites, prefs, setPrefs } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [person, setPerson] = useState("all");
  const [sort, setSort] = useState("due");
  const [fav, setFav] = useState(false);
  const actions = useProjectActions();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return projects
      .filter((p) => (!s || `${p.name} ${p.summary} ${p.key}`.toLowerCase().includes(s)) && (status === "all" || p.status === status) && (person === "all" || p.memberIds.includes(person)) && (!fav || favorites.includes(p.id)))
      .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "progress" ? projectProgress(b.id, tasks).percent - projectProgress(a.id, tasks).percent : a.due.localeCompare(b.due)));
  }, [projects, tasks, q, status, person, sort, fav, favorites]);
  const grid = prefs.projectView === "grid";
  const filtered = q || status !== "all" || person !== "all" || fav;
  const clear = () => { setQ(""); setStatus("all"); setPerson("all"); setFav(false); };

  return (
    <>
      <PageHead title="Projects" sub={`${projects.length} in this workspace, ${projects.filter((p) => p.status === "active" || p.status === "at-risk").length} moving now`}>
        <Button variant="primary" onClick={() => useUI.getState().openProjectForm({})}><Plus size={17} aria-hidden />New project</Button>
      </PageHead>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-64"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden /><input type="search" className="field pl-9! h-9 min-h-9!" placeholder="Search projects" aria-label="Search projects" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <FilterMenu label="Status" value={status} onChange={setStatus} options={[{ value: "all", label: "Any status" }, ...(Object.keys(PROJECT_STATUS_NAME) as ProjectStatus[]).map((s) => ({ value: s, label: PROJECT_STATUS_NAME[s], icon: <ProjectStatusIcon status={s} /> }))]} />
        <FilterMenu label="Person" value={person} onChange={setPerson} options={[{ value: "all", label: "Anyone" }, ...members.map((m) => ({ value: m.id, label: m.name, icon: <Avatar member={m} size={20} /> }))]} />
        <button type="button" aria-pressed={fav} onClick={() => setFav(!fav)} className={clsx("inline-flex h-9 items-center gap-1.5 rounded-[9px] border px-3 text-[13px] font-medium", fav ? "border-ink bg-ink text-bg" : "bg-surface hover:border-line-strong")}><Star size={14} aria-hidden />Favourites</button>
        <FilterMenu label="Sort: Deadline" value={sort} onChange={setSort} options={[{ value: "due", label: "Deadline" }, { value: "name", label: "Name" }, { value: "progress", label: "Most progress" }]} />
        {filtered && <button type="button" className="px-2 text-[13px] font-semibold text-link hover:underline" onClick={clear}>Clear filters</button>}
        <span className="ml-auto"><Segmented id="pview" label="Layout" value={prefs.projectView} onChange={(projectView) => setPrefs({ projectView })} options={[{ value: "grid", label: "Cards", icon: LayoutGrid }, { value: "list", label: "List", icon: List }]} /></span>
      </div>

      {list.length === 0 ? (
        <div className="panel">{projects.length === 0 ? <EmptyState icon={FolderPlus} title="Start your first project" body="Name it, add a deadline and a couple of stops. You can invite the team later." action={<Button variant="primary" onClick={() => useUI.getState().openProjectForm({})}>Create a project</Button>} /> : <EmptyState icon={SearchX} title="No project matches" body="Try another word or remove a filter." action={<Button onClick={clear}>Clear filters</Button>} />}</div>
      ) : grid ? (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"><AnimatePresence mode="popLayout" initial={false}>{list.map((p) => {
          const g = projectProgress(p.id, tasks);
          return (
            <motion.li layout key={p.id} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }} className="panel group relative flex flex-col p-5 transition-[border-color] hover:border-line-strong">
              <div className="flex items-start justify-between gap-2"><Link href={`/app/projects/view?id=${p.id}`} className="heading pt-1.5 text-lg after:absolute after:inset-0 after:rounded-[14px]">{p.name}</Link>
                <span className="relative z-10 -mr-2 flex"><StarButton id={p.id} name={p.name} /><Menu label={`More for ${p.name}`} align="end" className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-sunken hover:text-ink" trigger={<MoreHorizontal size={18} aria-hidden />} items={actions(p)} /></span></div>
              <p className="mt-1.5 mb-5 line-clamp-2 min-h-10 text-sm text-muted">{p.summary || "No summary yet."}</p>
              <Track color={p.color} stops={p.milestones} label={`${p.name}, stops reached`} />
              <div className="mt-2 flex justify-between text-[13px] text-muted"><span>{p.milestones.filter((m) => m.done).length} of {p.milestones.length} stops</span><span>{g.total ? <><b className="font-semibold text-ink">{g.percent}%</b> of tasks done</> : "No tasks yet"}</span></div>
              <div className="mt-4 flex items-center justify-between border-t pt-3"><span className="relative z-10"><StatusMenu project={p} /></span><span className="text-[13px] text-muted">{p.status === "done" ? `Closed ${shortDate(p.due)}` : `Due ${dueText(p.due)}`}</span><AvatarStack members={members.filter((m) => p.memberIds.includes(m.id))} max={3} /></div>
            </motion.li>
          );
        })}</AnimatePresence></ul>
      ) : (
        <div className="panel relative overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-[13px] text-muted"><tr className="border-b">{["Project", "Status", "Stops and tasks done", "Deadline", "Team", ""].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
          <tbody>{list.map((p) => { const g = projectProgress(p.id, tasks); return (
            <tr key={p.id} className="border-b last:border-0 hover:bg-sunken/60"><td className="px-4 py-2.5"><Link href={`/app/projects/view?id=${p.id}`} className="font-semibold hover:underline">{p.name}</Link></td><td className="px-4"><StatusMenu project={p} /></td>
              <td className="w-[240px] px-4"><div className="flex items-center gap-3"><div className="flex-1"><Track color={p.color} stops={p.milestones} label={`${p.name}, stops reached`} height={5} /></div><span className="w-9 text-right text-[13px]">{g.percent}%</span></div></td>
              <td className="px-4 text-muted">{shortDate(p.due)}</td><td className="px-4"><AvatarStack members={members.filter((m) => p.memberIds.includes(m.id))} /></td>
              <td className="px-2"><span className="flex justify-end"><StarButton id={p.id} name={p.name} /><Menu label={`More for ${p.name}`} align="end" className="grid size-9 place-items-center rounded-[9px] text-muted hover:bg-sunken" trigger={<MoreHorizontal size={18} aria-hidden />} items={actions(p)} /></span></td></tr>
          ); })}</tbody></table></div>
      )}
    </>
  );
}
