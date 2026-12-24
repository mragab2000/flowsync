"use client";
import clsx from "clsx";
import { Mail, MapPin, Search, SearchX, UserMinus, UserPlus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { ME } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Access, Member } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { Avatar, Button, Dialog, EmptyState, Field, FilterMenu } from "../ui";
import { ActivityItem, PageHead, Panel, TaskLine } from "./parts";

const ACCESS: Record<Access, string> = { Owner: "Everything, including plan and deletion", Admin: "Manages people and every project", Member: "Creates and edits projects and tasks", Guest: "Works only on projects they are added to" };
const PRESENCE = { available: "Available", focus: "Focusing", away: "Away" };

function Presence({ m }: { m: Member }) {
  if (m.pending) return <span className="text-[13px] font-medium text-warn">Invited</span>;
  return <span className="inline-flex items-center gap-1.5 text-[13px] text-muted"><i className={clsx("size-2 rounded-full", m.presence === "available" ? "bg-[var(--l3)]" : m.presence === "focus" ? "bg-[var(--l5)]" : "border-2 border-line-strong")} />{PRESENCE[m.presence]}</span>;
}

export function TeamPage() {
  const { members, tasks, projects, activity } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [access, setAccess] = useState("all");
  const [invite, setInvite] = useState(false);
  const id = params.get("member");
  const list = members.filter((m) => `${m.name} ${m.title} ${m.location}`.toLowerCase().includes(q.trim().toLowerCase()) && (access === "all" || m.access === access));
  const teamFeed = activity.filter((a) => a.kind === "team" || a.kind === "task").slice(0, 6);
  return (
    <>
      <PageHead title="Team" sub={`${members.filter((m) => !m.pending).length} people${members.some((m) => m.pending) ? `, ${members.filter((m) => m.pending).length} invited` : ""}`}><Button variant="primary" onClick={() => setInvite(true)}><UserPlus size={17} aria-hidden />Invite someone</Button></PageHead>
      <div className="mb-5 flex flex-wrap gap-2">
        <label className="relative w-full sm:w-64"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden /><input type="search" className="field h-9 min-h-9! pl-9!" placeholder="Search people" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <FilterMenu label="Access" value={access} onChange={setAccess} options={[{ value: "all", label: "Any access" }, ...Object.keys(ACCESS).map((a) => ({ value: a, label: a }))]} />
      </div>
      <div className="grid gap-5 2xl:grid-cols-[1fr_380px]">
        {list.length ? (
          <ul className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((m) => {
            const open = tasks.filter((t) => t.assigneeId === m.id && t.status !== "done").length;
            const ps = projects.filter((p) => p.memberIds.includes(m.id) && p.status !== "done");
            return (
              <li key={m.id} className="panel relative p-5 transition-colors hover:border-line-strong">
                <div className="flex items-start justify-between"><Avatar member={m} size={52} /><Presence m={m} /></div>
                <h2 className="mt-4 font-semibold"><button type="button" onClick={() => router.push(`/app/team?member=${m.id}`, { scroll: false })} className="text-left after:absolute after:inset-0 after:rounded-[14px]">{m.name}{m.id === ME && <span className="font-normal text-muted"> (you)</span>}</button></h2>
                <p className="text-sm text-muted">{m.title}</p>
                <div className="mt-4 flex h-3 items-center gap-1" aria-label={`On ${ps.length} projects`} role="img">{ps.map((p) => <i key={p.id} title={p.name} className="h-1.5 w-7 rounded-full" style={{ background: `var(--${p.color})` }} />)}</div>
                <div className="mt-2 flex justify-between text-[13px] text-muted"><span>{open} open task{open === 1 ? "" : "s"}</span><span>{m.access}</span></div>
              </li>
            );
          })}</ul>
        ) : <div className="panel"><EmptyState icon={SearchX} title="Nobody matches" body="Try another name or access level." action={<Button onClick={() => { setQ(""); setAccess("all"); }}>Clear filters</Button>} /></div>}
        <Panel title="Team activity" className="self-start"><ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-1">{teamFeed.map((a) => <li key={a.id}><ActivityItem a={a} /></li>)}</ul></Panel>
      </div>
      <Profile id={id} close={() => router.replace("/app/team", { scroll: false })} />
      <Dialog open={invite} onClose={() => setInvite(false)} title="Invite someone" description="They appear on the team page as invited. This concept has no server, so no email is sent."><InviteForm done={() => setInvite(false)} /></Dialog>
    </>
  );
}

function InviteForm({ done }: { done: () => void }) {
  const { invite, members } = useStore();
  const [f, setF] = useState({ name: "", email: "", title: "", access: "Member" as Access });
  const [err, setErr] = useState<{ name?: string; email?: string }>({});
  const set = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setErr({}); };
  return (
    <form noValidate className="grid gap-4 pt-1" onSubmit={(e) => {
      e.preventDefault();
      const email = f.email.trim().toLowerCase();
      const er = { name: f.name.trim() ? undefined : "Write their name.", email: !/^\S+@\S+\.\S+$/.test(email) ? "Write a full email address, such as sam@company.com." : members.some((m) => m.email.toLowerCase() === email) ? "This person is already on the team." : undefined };
      if (er.name || er.email) { setErr(er); return; }
      invite({ name: f.name.trim(), email, title: f.title.trim(), access: f.access });
      done();
      useUI.getState().toast(`${f.name.trim()} was added as invited`);
    }}>
      <Field label="Name" error={err.name}>{(p) => <input {...p} data-autofocus className="field" autoComplete="off" value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Sam Lee" />}</Field>
      <Field label="Work email" error={err.email}>{(p) => <input {...p} type="email" className="field" autoComplete="off" value={f.email} onChange={(e) => set({ email: e.target.value })} placeholder="sam@company.com" />}</Field>
      <Field label="Job title">{(p) => <input {...p} className="field" value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="Content designer" />}</Field>
      <Field label="Access" hint={ACCESS[f.access]}>{(p) => <select {...p} className="field" value={f.access} onChange={(e) => set({ access: e.target.value as Access })}>{(["Admin", "Member", "Guest"] as const).map((a) => <option key={a}>{a}</option>)}</select>}</Field>
      <div className="flex justify-end gap-2 pt-1"><Button onClick={done}>Cancel</Button><Button type="submit" variant="primary">Add invitation</Button></div>
    </form>
  );
}

function Profile({ id, close }: { id: string | null; close: () => void }) {
  const { members, tasks, projects, activity, updateMember, removeMember, restore } = useStore();
  const found = members.find((x) => x.id === id);
  const last = useRef(found);
  if (found) last.current = found;
  const m = found ?? (id ? undefined : last.current);
  const mine = m ? tasks.filter((t) => t.assigneeId === m.id) : [];
  const open = mine.filter((t) => t.status !== "done").sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9"));
  const feed = m ? activity.filter((a) => a.actorId === m.id).slice(0, 4) : [];
  const ui = useUI.getState();
  return (
    <Dialog open={!!id} onClose={close} kind="drawer" title={m?.name ?? "Person not found"} hideTitle>
      {!m ? <EmptyState icon={SearchX} title="This person is not on the team" body="They may have been removed." action={<Button onClick={close}>Close</Button>} /> : (
        <div>
          <div className="flex items-center gap-4"><Avatar member={m} size={72} /><div><h3 className="heading text-2xl">{m.name}</h3><p className="text-sm text-muted">{m.title}</p><div className="mt-1.5"><Presence m={m} /></div></div></div>
          <p className="mt-5 text-[15px]">{m.bio}</p>
          <ul className="mt-4 grid gap-2 text-sm"><li className="flex items-center gap-2.5"><Mail size={16} className="text-muted" aria-hidden />{m.email}</li><li className="flex items-center gap-2.5"><MapPin size={16} className="text-muted" aria-hidden />{m.location}</li></ul>
          <div className="mt-6 rounded-[12px] bg-sunken p-4">
            <Field label="Access" hint={m.access === "Owner" ? "The workspace needs one owner, so this cannot be changed." : ACCESS[m.access]}>{(p) => <select {...p} className="field" disabled={m.access === "Owner"} value={m.access} onChange={(e) => { updateMember(m.id, { access: e.target.value as Access }); ui.toast(`${m.name.split(" ")[0]} is now ${e.target.value === "Admin" ? "an" : "a"} ${e.target.value}`); }}>{Object.keys(ACCESS).filter((a) => a !== "Owner" || m.access === "Owner").map((a) => <option key={a}>{a}</option>)}</select>}</Field>
            {m.pending && <Button size="sm" className="mt-3" onClick={() => updateMember(m.id, { pending: false, presence: "available" })}>Mark as joined</Button>}
          </div>
          <h4 className="mt-7 mb-2 text-sm font-semibold">Projects</h4>
          {projects.some((p) => p.memberIds.includes(m.id)) ? <ul className="grid gap-2">{projects.filter((p) => p.memberIds.includes(m.id)).map((p) => <li key={p.id} className="flex items-center gap-2.5 text-sm"><i className="h-1.5 w-5 rounded-full" style={{ background: `var(--${p.color})` }} />{p.name}{p.leadId === m.id && <span className="text-[13px] text-muted">Lead</span>}</li>)}</ul> : <p className="text-sm text-muted">Not on a project yet.</p>}
          <h4 className="mt-7 mb-1 text-sm font-semibold">Open tasks</h4>
          {open.length ? <div className="-mx-2">{open.slice(0, 5).map((t) => <TaskLine key={t.id} task={t} />)}</div> : <p className="text-sm text-muted">Nothing open right now.</p>}
          {feed.length > 0 && <><h4 className="mt-7 mb-3 text-sm font-semibold">Recent activity</h4><ul className="grid gap-4">{feed.map((a) => <li key={a.id}><ActivityItem a={a} /></li>)}</ul></>}
          {m.id !== ME && <Button className="mt-8 text-danger!" onClick={() => ui.ask({ title: `Remove ${m.name}?`, body: open.length ? `Their ${open.length} open task${open.length > 1 ? "s" : ""} will have no assignee.` : "They have no open tasks.", confirm: "Remove person", run: () => { close(); const s = removeMember(m.id); ui.toast(`${m.name} was removed`, { label: "Undo", run: () => restore(s) }); } })}><UserMinus size={16} aria-hidden />Remove from team</Button>}
        </div>
      )}
    </Dialog>
  );
}
