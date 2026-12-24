"use client";
import { Copy, TrainFront } from "lucide-react";
import { useState } from "react";
import { Button, Field } from "../ui";

const EMPTY = { name: "", email: "", topic: "A question about features", message: "" };
export function ContactForm() {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState<Partial<Record<keyof typeof EMPTY, string>>>({});
  const [saved, setSaved] = useState<typeof EMPTY | null>(null);
  const [copied, setCopied] = useState("");
  const set = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setErr({}); };
  if (saved) return (
    <div role="status" className="py-4"><span className="grid size-12 place-items-center rounded-full bg-signal text-[#14203a]"><TrainFront size={22} aria-hidden /></span>
      <h2 className="heading mt-5 text-2xl">Your message is saved here</h2><p className="mt-2 max-w-md text-muted">Thanks, {saved.name.split(" ")[0]}. This concept has no server, so nothing was sent. The message is stored in this browser, and you can copy it to use elsewhere.</p>
      <blockquote className="mt-5 rounded-[12px] bg-sunken p-4 text-sm whitespace-pre-wrap">{saved.message}</blockquote>
      <div className="mt-5 flex flex-wrap items-center gap-2"><Button onClick={async () => { try { await navigator.clipboard.writeText(saved.message); setCopied("Copied"); } catch { setCopied("Your browser blocked copying"); } }}><Copy size={16} aria-hidden />Copy message</Button><Button variant="ghost" onClick={() => { setSaved(null); setF({ ...EMPTY, name: saved.name, email: saved.email }); setCopied(""); }}>Write another</Button><span role="status" className="text-sm text-muted">{copied}</span></div></div>
  );
  return (
    <form noValidate className="grid gap-5" onSubmit={(e) => {
      e.preventDefault();
      const er = { name: f.name.trim() ? undefined : "Tell us your name.", email: /^\S+@\S+\.\S+$/.test(f.email.trim()) ? undefined : "Write a full email address, such as sam@company.com.", message: f.message.trim().length >= 10 ? undefined : "Write a sentence or two so the question is clear." };
      if (er.name || er.email || er.message) { setErr(er); requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
      const v = { ...f, name: f.name.trim(), message: f.message.trim() };
      try { const k = "flowsync-messages"; localStorage.setItem(k, JSON.stringify([{ ...v, at: new Date().toISOString() }, ...JSON.parse(localStorage.getItem(k) ?? "[]")].slice(0, 20))); } catch { /* still shown on screen */ }
      setSaved(v);
    }}>
      <div className="grid gap-5 sm:grid-cols-2"><Field label="Your name" error={err.name}>{(p) => <input {...p} className="field" autoComplete="name" value={f.name} onChange={(e) => set({ name: e.target.value })} />}</Field>
        <Field label="Email" error={err.email}>{(p) => <input {...p} type="email" className="field" autoComplete="email" value={f.email} onChange={(e) => set({ email: e.target.value })} />}</Field></div>
      <Field label="What is it about?">{(p) => <select {...p} className="field" value={f.topic} onChange={(e) => set({ topic: e.target.value })}>{["A question about features", "Plans and pricing", "Working together", "Something is not working"].map((t) => <option key={t}>{t}</option>)}</select>}</Field>
      <Field label="Message" error={err.message}>{(p) => <textarea {...p} className="field min-h-36" value={f.message} onChange={(e) => set({ message: e.target.value })} />}</Field>
      <div className="flex flex-wrap items-center gap-4"><Button type="submit" variant="primary" size="lg">Save message</Button><p className="text-sm text-muted">Stored in this browser only.</p></div>
    </form>
  );
}
