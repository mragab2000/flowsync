"use client";
import { Download, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { useState, type ReactNode } from "react";
import { today } from "@/lib/date";
import { ME } from "@/lib/seed";
import { PLANS } from "@/lib/plans";
import { useStore } from "@/lib/store";
import { setTheme, useTheme } from "@/lib/theme";
import type { Member, Prefs } from "@/lib/types";
import { useUI } from "@/lib/ui-store";
import { Avatar, Button, ButtonLink, Field, Segmented, Switch } from "../ui";
import { PageHead } from "./parts";

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return <section className="grid gap-x-10 gap-y-4 border-t py-8 md:grid-cols-[240px_1fr]"><div><h2 className="heading text-lg">{title}</h2><p className="mt-1.5 text-sm text-muted">{note}</p></div><div className="panel p-5 sm:p-6">{children}</div></section>;
}
const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><span className="text-sm font-medium">{label}</span>{children}</div>;

export function SettingsPage() {
  const { members, prefs, setPrefs, updateMember, reset } = useStore();
  const me = members.find((m) => m.id === ME)!;
  const theme = useTheme();
  const toast = useUI((s) => s.toast);
  const [f, setF] = useState({ name: me.name, title: me.title, email: me.email, location: me.location, bio: me.bio, presence: me.presence });
  const [err, setErr] = useState<{ name?: string; email?: string }>({});
  const dirty = (Object.keys(f) as (keyof typeof f)[]).some((k) => f[k] !== me[k]);
  const plan = PLANS.find((p) => p.id === prefs.plan)!;
  const notify = (k: keyof Prefs["notify"], v: boolean) => setPrefs({ notify: { ...prefs.notify, [k]: v } });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const er = { name: f.name.trim() ? undefined : "Your name cannot be empty.", email: /^\S+@\S+\.\S+$/.test(f.email.trim()) ? undefined : "Write a full email address." };
    if (er.name || er.email) { setErr(er); return; }
    const v = { ...f, name: f.name.trim(), email: f.email.trim() };
    updateMember(ME, v); setF(v); toast("Profile saved");
  };
  const download = () => {
    const { members, projects, tasks, activity, notices, favorites, prefs } = useStore.getState();
    const url = URL.createObjectURL(new Blob([JSON.stringify({ members, projects, tasks, activity, notices, favorites, prefs }, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `flowsync-workspace-${today()}.json` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast("Workspace downloaded");
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHead title="Settings" sub="Changes are saved in this browser." />
      <Section title="Profile" note="How you appear to your team.">
        <form onSubmit={save} noValidate className="grid gap-4">
          <div className="flex items-center gap-4"><Avatar member={{ ...me, name: f.name || "?" }} size={60} /><Segmented id="presence" label="Presence" value={f.presence} onChange={(presence: Member["presence"]) => setF({ ...f, presence })} options={[{ value: "available", label: "Available" }, { value: "focus", label: "Focusing" }, { value: "away", label: "Away" }]} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={err.name}>{(p) => <input {...p} className="field" value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setErr({}); }} />}</Field>
            <Field label="Job title">{(p) => <input {...p} className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
            <Field label="Email" error={err.email}>{(p) => <input {...p} type="email" className="field" value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setErr({}); }} />}</Field>
            <Field label="Location">{(p) => <input {...p} className="field" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />}</Field>
          </div>
          <Field label="About you">{(p) => <textarea {...p} className="field min-h-20" maxLength={200} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />}</Field>
          <div className="flex justify-end"><Button type="submit" variant="primary" disabled={!dirty}>Save profile</Button></div>
        </form>
      </Section>
      <Section title="Appearance" note="Set it once and every page follows.">
        <div className="divide-y">
          <Row label="Theme"><Segmented id="theme" label="Theme" value={theme} onChange={setTheme} options={[{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }, { value: "system", label: "Device", icon: Monitor }]} /></Row>
          <Row label="Task list spacing"><Segmented id="density" label="Task list spacing" value={prefs.density} onChange={(density) => setPrefs({ density })} options={[{ value: "comfortable", label: "Roomy" }, { value: "compact", label: "Tight" }]} /></Row>
          <Row label="Week starts on"><Segmented id="week" label="Week starts on" value={prefs.weekStart} onChange={(weekStart) => setPrefs({ weekStart })} options={[{ value: "monday", label: "Monday" }, { value: "sunday", label: "Sunday" }]} /></Row>
        </div>
      </Section>
      <Section title="Notifications" note="Choose what lands in your notifications.">
        <div className="-my-3 divide-y">
          <Switch label="Assignments" hint="When a task gets a new owner" checked={prefs.notify.assigned} onChange={(v) => notify("assigned", v)} />
          <Switch label="Comments" hint="When a comment is added to a task" checked={prefs.notify.comment} onChange={(v) => notify("comment", v)} />
          <Switch label="Project status" hint="When a project changes status" checked={prefs.notify.project} onChange={(v) => notify("project", v)} />
          <Switch label="Team" hint="When people are invited or their access changes" checked={prefs.notify.team} onChange={(v) => notify("team", v)} />
        </div>
      </Section>
      <Section title="Plan" note="Nothing is charged. Plans here are for show.">
        <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-semibold">{plan.name}</p><p className="text-sm text-muted">{plan.pitch}</p></div><ButtonLink href="/pricing">Compare plans</ButtonLink></div>
      </Section>
      <Section title="Your data" note="Everything lives in this browser's storage.">
        <div className="flex flex-wrap gap-2"><Button onClick={download}><Download size={16} aria-hidden />Download as JSON</Button>
          <Button className="text-danger!" onClick={() => useUI.getState().ask({ title: "Restore the sample workspace?", body: "Your projects, tasks, people and settings in this browser will be replaced. This cannot be undone.", confirm: "Restore sample", run: () => { reset(); const m = useStore.getState().members.find((x) => x.id === ME)!; setF({ name: m.name, title: m.title, email: m.email, location: m.location, bio: m.bio, presence: m.presence }); toast("Sample workspace restored"); } })}><RotateCcw size={16} aria-hidden />Restore sample workspace</Button></div>
      </Section>
    </div>
  );
}
