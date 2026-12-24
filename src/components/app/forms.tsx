"use client";
import clsx from "clsx";
import { Check, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addDays, today } from "@/lib/date";
import { ME } from "@/lib/seed";
import { PROJECT_STATUS_NAME, STATUS_NAME, useStore } from "@/lib/store";
import type { LineColor, Milestone, Priority, Project, ProjectStatus, TaskStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { PRIORITY_NAME } from "../marks";
import { Avatar, Button, Dialog, Field, IconButton } from "../ui";
import { useOpenTask } from "./hooks";

const COLORS: [LineColor, string][] = [["l1", "Blue"], ["l2", "Coral"], ["l3", "Green"], ["l4", "Violet"], ["l5", "Amber"], ["l6", "Pink"]];

export function TaskFormHost() {
  const form = useUI((s) => s.taskForm);
  const close = () => useUI.getState().openTaskForm(null);
  return (
    <Dialog open={!!form} onClose={close} title="New task" description="Give it a clear title. Everything else can change later." wide>
      <TaskForm initial={form ?? {}} onDone={close} />
    </Dialog>
  );
}

function TaskForm({ initial, onDone }: { initial: { projectId?: string; status?: TaskStatus; due?: string }; onDone: () => void }) {
  const { projects, members, addTask } = useStore();
  const toast = useUI((s) => s.toast);
  const open = useOpenTask();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProject] = useState(initial.projectId ?? projects.find((p) => p.status === "active")?.id ?? projects[0]?.id ?? "");
  const [status, setStatus] = useState<TaskStatus>(initial.status ?? "todo");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState(initial.due ?? "");
  const [assignee, setAssignee] = useState(ME);
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");

  if (!projects.length) return (
    <div className="py-4 text-sm"><p>Tasks belong to a project, and there are none yet.</p><Button variant="primary" className="mt-4" onClick={() => { onDone(); useUI.getState().openProjectForm({}); }}>Create a project first</Button></div>
  );
  return (
    <form className="grid gap-4 pt-1" noValidate onSubmit={(e) => {
      e.preventDefault();
      if (!title.trim()) { setError("Write a title so people know what to do."); return; }
      const id = addTask({ title: title.trim(), description: description.trim(), projectId, status, priority, due: due || null, assigneeId: assignee || null, tags: [...new Set(tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 5) });
      onDone();
      toast("Task created", { label: "Open", run: () => open(id) });
    }}>
      <Field label="Title" error={error}>{(p) => <input {...p} className="field" data-autofocus maxLength={140} value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} placeholder="Check the sign-up form on small phones" />}</Field>
      <Field label="Description">{(p) => <textarea {...p} className="field min-h-24" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does finished look like?" />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project">{(p) => <select {...p} className="field" value={projectId} onChange={(e) => setProject(e.target.value)}>{projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</Field>
        <Field label="Assignee">{(p) => <select {...p} className="field" value={assignee} onChange={(e) => setAssignee(e.target.value)}><option value="">Nobody yet</option>{members.map((x) => <option key={x.id} value={x.id}>{x.name}{x.id === ME ? " (you)" : ""}</option>)}</select>}</Field>
        <Field label="Status">{(p) => <select {...p} className="field" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>{Object.entries(STATUS_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
        <Field label="Priority">{(p) => <select {...p} className="field" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>{Object.entries(PRIORITY_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
        <Field label="Due date">{(p) => <input {...p} type="date" className="field" value={due} onChange={(e) => setDue(e.target.value)} />}</Field>
        <Field label="Tags" hint="Separate with commas, up to five.">{(p) => <input {...p} className="field" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="testing, interface" />}</Field>
      </div>
      <div className="flex justify-end gap-2 pt-2"><Button onClick={onDone}>Cancel</Button><Button type="submit" variant="primary">Create task</Button></div>
    </form>
  );
}

export function ProjectFormHost() {
  const form = useUI((s) => s.projectForm);
  const project = useStore((s) => s.projects.find((p) => p.id === form?.id));
  const close = () => useUI.getState().openProjectForm(null);
  return (
    <Dialog open={!!form} onClose={close} title={project ? "Edit project" : "New project"} description={project ? undefined : "A project is a line with stops. Two or three stops are enough to start."} wide>
      <ProjectForm key={form?.id ?? "new"} project={project} onDone={close} />
    </Dialog>
  );
}

function ProjectForm({ project, onDone }: { project?: Project; onDone: () => void }) {
  const { members, addProject, updateProject, projects } = useStore();
  const toast = useUI((s) => s.toast);
  const router = useRouter();
  const [f, setF] = useState(() => ({
    name: project?.name ?? "", summary: project?.summary ?? "", color: project?.color ?? COLORS[projects.length % 6][0], status: (project?.status ?? "planned") as ProjectStatus,
    start: project?.start ?? today(), due: project?.due ?? addDays(today(), 28), leadId: project?.leadId ?? ME, memberIds: project?.memberIds ?? [ME],
    milestones: project?.milestones ?? ([{ id: "m1", name: "First version", date: addDays(today(), 14), done: false }, { id: "m2", name: "Launch", date: addDays(today(), 28), done: false }] as Milestone[]),
  }));
  const [err, setErr] = useState<{ name?: string; due?: string }>({});
  const set = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setErr({}); };
  const stop = (id: string, p: Partial<Milestone>) => set({ milestones: f.milestones.map((m) => (m.id === id ? { ...m, ...p } : m)) });

  return (
    <form className="grid gap-5 pt-1" noValidate onSubmit={(e) => {
      e.preventDefault();
      const errors = { name: f.name.trim() ? undefined : "Give the project a name.", due: !f.start || !f.due ? "Pick a start date and a deadline." : f.due < f.start ? "The deadline is before the start date." : undefined };
      if (errors.name || errors.due) { setErr(errors); return; }
      const data = { ...f, name: f.name.trim(), summary: f.summary.trim(), memberIds: [...new Set([f.leadId, ...f.memberIds])], milestones: f.milestones.filter((m) => m.name.trim() && m.date).map((m) => ({ ...m, name: m.name.trim() })).sort((a, b) => a.date.localeCompare(b.date)) };
      onDone();
      if (project) { updateProject(project.id, data); toast("Project saved"); }
      else { const id = addProject(data); toast("Project created"); router.push(`/app/projects/view?id=${id}`); }
    }}>
      <Field label="Name" error={err.name}>{(p) => <input {...p} data-autofocus maxLength={60} className="field" value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Partner portal" />}</Field>
      <Field label="Summary">{(p) => <textarea {...p} className="field min-h-18" maxLength={200} value={f.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="What will be true when this is done?" />}</Field>
      <fieldset><legend className="mb-2 text-[13px] font-semibold">Line colour</legend>
        <div className="flex flex-wrap gap-2">{COLORS.map(([c, name]) => (
          <label key={c} className="cursor-pointer" title={name}><input type="radio" name="color" className="peer sr-only" checked={f.color === c} onChange={() => set({ color: c })} aria-label={name} />
            <span className="grid size-9 place-items-center rounded-full border-4 border-surface text-white ring-2 ring-transparent transition peer-checked:ring-ink peer-focus-visible:outline-3 peer-focus-visible:outline-link" style={{ background: `var(--${c})` }}>{f.color === c && <Check size={16} strokeWidth={3} aria-hidden />}</span></label>
        ))}</div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">{(p) => <select {...p} className="field" value={f.status} onChange={(e) => set({ status: e.target.value as ProjectStatus })}>{Object.entries(PROJECT_STATUS_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>}</Field>
        <Field label="Lead">{(p) => <select {...p} className="field" value={f.leadId} onChange={(e) => set({ leadId: e.target.value })}>{members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>}</Field>
        <Field label="Start date">{(p) => <input {...p} type="date" className="field" value={f.start} onChange={(e) => set({ start: e.target.value })} />}</Field>
        <Field label="Deadline" error={err.due}>{(p) => <input {...p} type="date" className="field" value={f.due} onChange={(e) => set({ due: e.target.value })} />}</Field>
      </div>
      <fieldset><legend className="mb-2 text-[13px] font-semibold">Team</legend>
        <div className="flex flex-wrap gap-2">{members.map((m) => {
          const on = f.memberIds.includes(m.id) || f.leadId === m.id;
          return (
            <label key={m.id} className={clsx("flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13px] font-medium transition-colors has-focus-visible:outline-3 has-focus-visible:outline-link", on ? "border-ink bg-sunken" : "text-muted hover:border-line-strong")}>
              <input type="checkbox" className="sr-only" checked={on} disabled={f.leadId === m.id} onChange={() => set({ memberIds: on ? f.memberIds.filter((x) => x !== m.id) : [...f.memberIds, m.id] })} /><Avatar member={m} size={24} />{m.name.split(" ")[0]}{on && <Check size={14} aria-hidden />}
            </label>
          );
        })}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-[13px] font-semibold">Stops</legend>
        <div className="grid gap-2">
          {f.milestones.map((m, i) => (
            <div key={m.id} className="flex items-center gap-2">
              <span aria-hidden className="size-4 shrink-0 rounded-full border-4" style={{ borderColor: `var(--${f.color})`, background: m.done ? `var(--${f.color})` : undefined }} />
              <input className="field min-w-0 flex-1" aria-label={`Stop ${i + 1} name`} value={m.name} onChange={(e) => stop(m.id, { name: e.target.value })} placeholder="Stop name" />
              <input type="date" className="field w-[148px]! shrink-0" aria-label={`Stop ${i + 1} date`} value={m.date} onChange={(e) => stop(m.id, { date: e.target.value })} />
              <IconButton label={`Remove stop ${i + 1}`} icon={Trash2} size={16} onClick={() => set({ milestones: f.milestones.filter((x) => x.id !== m.id) })} />
            </div>
          ))}
          {f.milestones.length < 6 && <button type="button" className="mt-1 flex w-fit items-center gap-1.5 text-[13px] font-semibold text-link hover:underline" onClick={() => set({ milestones: [...f.milestones, { id: Math.random().toString(36).slice(2), name: "", date: f.due || today(), done: false }] })}><Plus size={15} aria-hidden />Add a stop</button>}
        </div>
      </fieldset>
      <div className="flex justify-end gap-2 pt-1"><Button onClick={onDone}>Cancel</Button><Button type="submit" variant="primary">{project ? "Save project" : "Create project"}</Button></div>
    </form>
  );
}
