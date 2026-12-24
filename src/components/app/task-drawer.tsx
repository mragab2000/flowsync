"use client";
import { ArrowUpRight, Link2, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ago } from "@/lib/date";
import { ME } from "@/lib/seed";
import { STATUS_NAME, useStore } from "@/lib/store";
import type { Priority, Task, TaskStatus } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { PRIORITY_NAME, PriorityMark, StatusIcon } from "../marks";
import { Avatar, Button, Dialog, EmptyState, IconButton } from "../ui";
import { useOpenTask } from "./hooks";
import { SearchX } from "lucide-react";

export function askDeleteTask(task: Task, after?: () => void) {
  const ui = useUI.getState();
  ui.ask({
    title: "Delete this task?", body: `"${task.title}" and its ${task.comments.length ? `${task.comments.length} comment${task.comments.length > 1 ? "s" : ""}` : "details"} will be removed.`, confirm: "Delete task",
    run: () => { after?.(); const snap = useStore.getState().deleteTask(task.id); ui.toast("Task deleted", { label: "Undo", run: () => useStore.getState().restore(snap) }); },
  });
}

export function TaskDrawer() {
  const id = useSearchParams().get("task");
  const open = useOpenTask();
  const task = useStore((s) => s.tasks.find((t) => t.id === id));
  // Keep the last task on screen while the drawer slides out.
  const last = useRef<Task | undefined>(task);
  if (task) last.current = task;
  const shown = task ?? (id ? undefined : last.current);
  return (
    <Dialog open={!!id} onClose={() => open(null)} title={shown?.title ?? "Task not found"} kind="drawer" hideTitle>
      {shown ? <Detail key={shown.id} task={shown} close={() => open(null)} /> : <EmptyState icon={SearchX} title="This task is gone" body="It may have been deleted, or the link comes from another browser." action={<Button onClick={() => open(null)}>Close</Button>} />}
    </Dialog>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid grid-cols-[104px_1fr] items-center gap-3"><span className="text-[13px] text-muted">{label}</span><span className="flex items-center gap-2">{children}</span></label>;
}
const ctl = "min-h-9 w-full max-w-[260px] rounded-[8px] border border-transparent bg-transparent px-2 text-sm font-medium hover:border-line-strong focus:border-line-strong";

function Detail({ task, close }: { task: Task; close: () => void }) {
  const { updateTask, members, projects, addComment, deleteComment } = useStore();
  const toast = useUI((s) => s.toast);
  const [title, setTitle] = useState(task.title);
  const [desc, setDesc] = useState(task.description);
  const [tags, setTags] = useState(task.tags.join(", "));
  const [comment, setComment] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const project = projects.find((p) => p.id === task.projectId);
  useEffect(() => {
    // The panel is not laid out until the dialog opens, so measure on the next frame.
    const f = requestAnimationFrame(() => { const a = area.current; if (a) { a.style.height = "auto"; a.style.height = `${a.scrollHeight}px`; } });
    return () => cancelAnimationFrame(f);
  }, [title]);
  const send = () => { if (!comment.trim()) return; addComment(task.id, comment.trim()); setComment(""); };

  return (
    <div>
      <div className="mb-3 flex min-h-9 pr-9 items-center gap-1 text-[13px] text-muted">
        <span className="font-semibold">{task.key}</span>
        {project && <Link href={`/app/projects/view?id=${project.id}`} className="ml-2 inline-flex items-center gap-1.5 font-medium text-ink hover:underline"><i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${project.color})` }} />{project.name}<ArrowUpRight size={13} aria-hidden /></Link>}
        <span className="ml-auto flex">
          <IconButton label="Copy link to task" icon={Link2} size={16} onClick={async () => { try { await navigator.clipboard.writeText(location.href); toast("Link copied. It works in this browser."); } catch { toast("Your browser blocked copying. Copy the address bar instead."); } }} />
          <IconButton label="Delete task" icon={Trash2} size={16} onClick={() => askDeleteTask(task, close)} />
        </span>
      </div>
      <textarea ref={area} aria-label="Task title" rows={1} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value.replace(/\n/g, ""))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
        onBlur={() => { const v = title.trim(); if (!v) setTitle(task.title); else if (v !== task.title) updateTask(task.id, { title: v }); }}
        className="heading -mx-2 w-[calc(100%+16px)] resize-none overflow-hidden rounded-[8px] bg-transparent px-2 py-1 text-[23px] hover:bg-sunken focus:bg-sunken" />

      <div className="mt-4 grid gap-1.5">
        <Row label="Status"><StatusIcon status={task.status} /><select className={ctl} value={task.status} onChange={(e) => updateTask(task.id, { status: e.target.value as TaskStatus })}>{Object.entries(STATUS_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Row>
        <Row label="Priority"><PriorityMark priority={task.priority} /><select className={ctl} value={task.priority} onChange={(e) => updateTask(task.id, { priority: e.target.value as Priority })}>{Object.entries(PRIORITY_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Row>
        <Row label="Assignee"><Avatar member={members.find((m) => m.id === task.assigneeId)} size={20} /><select className={ctl} value={task.assigneeId ?? ""} onChange={(e) => updateTask(task.id, { assigneeId: e.target.value || null })}><option value="">Nobody yet</option>{members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></Row>
        <Row label="Due date"><input type="date" className={ctl} value={task.due ?? ""} onChange={(e) => updateTask(task.id, { due: e.target.value || null })} /></Row>
        <Row label="Project"><select className={ctl} value={task.projectId} onChange={(e) => updateTask(task.id, { projectId: e.target.value })}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Row>
        <Row label="Tags"><input className={ctl} value={tags} placeholder="Add tags" onChange={(e) => setTags(e.target.value)} onBlur={() => { const next = [...new Set(tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 5); setTags(next.join(", ")); if (next.join() !== task.tags.join()) updateTask(task.id, { tags: next }); }} /></Row>
      </div>

      <h3 className="mt-7 mb-2 text-sm font-semibold">Description</h3>
      <textarea aria-label="Task description" className="field min-h-28 leading-relaxed" value={desc} placeholder="What does finished look like?" onChange={(e) => setDesc(e.target.value)} onBlur={() => { if (desc.trim() !== task.description) updateTask(task.id, { description: desc.trim() }); }} />

      <h3 className="mt-7 mb-3 text-sm font-semibold">Comments{task.comments.length > 0 && <span className="ml-1.5 font-normal text-muted">{task.comments.length}</span>}</h3>
      {task.comments.length === 0 && <p className="mb-4 text-sm text-muted">No comments yet. Ask a question or leave an update.</p>}
      <ul className="grid gap-4">
        {task.comments.map((c) => {
          const m = members.find((x) => x.id === c.authorId);
          return (
            <li key={c.id} className="group flex gap-3"><Avatar member={m} size={30} />
              <div className="min-w-0 flex-1"><p className="text-[13px]"><b className="font-semibold">{m?.name ?? "Former member"}</b><span className="ml-2 text-muted">{ago(c.at)}</span>{c.authorId === ME && <button type="button" className="ml-3 text-muted hover:text-danger hover:underline" onClick={() => deleteComment(task.id, c.id)}>Delete</button>}</p>
                <p className="mt-0.5 text-sm break-words whitespace-pre-wrap">{c.body}</p></div></li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-end gap-2">
        <textarea aria-label="Write a comment" rows={2} className="field" placeholder="Write a comment" value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
        <Button variant="primary" onClick={send} disabled={!comment.trim()} aria-label="Send comment" className="px-3!"><Send size={17} aria-hidden /></Button>
      </div>
    </div>
  );
}
