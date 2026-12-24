"use client";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, BarChart3, Bell, CalendarDays, Globe, KanbanSquare, LayoutGrid, ListChecks, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Plus, Search, Settings, Map as MapIcon, Users, X, FolderPlus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ago } from "@/lib/date";
import { ME } from "@/lib/seed";
import { loadWorkspace, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { Logo, StatusIcon, Wordmark } from "../marks";
import { ThemeToggle } from "../theme-toggle";
import { Avatar, Button, Dialog, IconButton, Menu } from "../ui";
import { ProjectFormHost, TaskFormHost } from "./forms";
import { useOpenTask } from "./hooks";
import { TaskDrawer } from "./task-drawer";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/app", label: "Overview", icon: MapIcon },
  { href: "/app/projects", label: "Projects", icon: LayoutGrid },
  { href: "/app/tasks", label: "Tasks", icon: ListChecks },
  { href: "/app/board", label: "Board", icon: KanbanSquare },
  { href: "/app/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/app/team", label: "Team", icon: Users },
  { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/app/activity", label: "Activity", icon: Activity },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
];
const clean = (p: string) => p.replace(/\/$/, "") || "/";

function NavLinks({ mini, onNavigate }: { mini?: boolean; onNavigate?: () => void }) {
  const path = clean(usePathname());
  const { favorites, projects, notices } = useStore();
  const unread = notices.filter((n) => !n.read).length;
  const favs = projects.filter((p) => favorites.includes(p.id));
  return (
    <nav aria-label="Workspace" className="scroll-thin flex-1 overflow-y-auto px-3 py-2">
      <ul className="grid gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = path === href || (href === "/app/projects" && path.startsWith("/app/projects"));
          return (
            <li key={href}>
              <Link href={href} onClick={onNavigate} aria-current={on ? "page" : undefined} title={mini ? label : undefined}
                className={clsx("relative flex h-10 items-center gap-3 rounded-[9px] text-sm font-medium transition-colors", mini ? "justify-center" : "px-3", on ? "bg-ink text-bg" : "text-muted hover:bg-sunken hover:text-ink")}>
                <Icon size={18} aria-hidden />{mini ? <span className="sr-only">{label}</span> : label}
                {href === "/app/notifications" && unread > 0 && (mini ? <span className="absolute top-2 right-2.5 size-2 rounded-full bg-signal" /> : <span className="ml-auto rounded-full bg-signal px-1.5 text-xs font-bold text-[#14203a]">{unread}<span className="sr-only"> unread</span></span>)}
              </Link>
            </li>
          );
        })}
      </ul>
      {!mini && (
        <div className="mt-6">
          <h2 className="px-3 text-[13px] font-semibold text-muted">Favourites</h2>
          {favs.length === 0 ? <p className="mt-1.5 px-3 text-[13px] text-muted">Star a project to keep it here.</p> : (
            <ul className="mt-1.5 grid gap-0.5">{favs.map((p) => <li key={p.id}><Link href={`/app/projects/view?id=${p.id}`} onClick={onNavigate} className="flex h-9 items-center gap-3 rounded-[9px] px-3 text-sm hover:bg-sunken"><i className="h-1.5 w-4.5 shrink-0 rounded-full" style={{ background: `var(--${p.color})` }} /><span className="truncate">{p.name}</span></Link></li>)}</ul>
          )}
        </div>
      )}
    </nav>
  );
}

function Loading() {
  return (
    <div className="flex min-h-dvh" role="status" aria-label="Loading your workspace">
      <div className="hidden w-[248px] border-r bg-surface p-4 lg:block"><Wordmark /><div className="mt-9 grid gap-3">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-8" />)}</div></div>
      <div className="flex-1 p-6 sm:p-10"><div className="skeleton h-9 w-64" /><div className="skeleton mt-8 h-72 rounded-[14px]!" /><div className="mt-5 grid gap-5 md:grid-cols-2"><div className="skeleton h-56 rounded-[14px]!" /><div className="skeleton h-56 rounded-[14px]!" /></div></div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [nav, setNav] = useState(false);
  const { prefs, setPrefs, members, notices } = useStore();
  const me = members.find((m) => m.id === ME);
  const mini = prefs.sidebarCollapsed;
  const path = usePathname();
  const router = useRouter();
  const unread = notices.filter((n) => !n.read).length;

  useEffect(() => {
    loadWorkspace().then(() => setReady(true));
    const sync = (e: StorageEvent) => { if (e.key === "flowsync-workspace" && e.newValue) void useStore.persist.rehydrate(); };
    const key = (e: KeyboardEvent) => {
      const ui = useUI.getState();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ui.setPalette(!ui.palette); return; }
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input,textarea,select,[contenteditable]") || document.querySelector("dialog[open]")) return;
      if (e.key === "n") { e.preventDefault(); ui.openTaskForm({}); }
      if (e.key === "/") { e.preventDefault(); ui.setPalette(true); }
    };
    addEventListener("storage", sync);
    addEventListener("keydown", key);
    return () => { removeEventListener("storage", sync); removeEventListener("keydown", key); };
  }, []);

  if (!ready) return <Loading />;
  return (
    <div className="flex min-h-dvh">
      <a href="#content" className="sr-only z-50 rounded bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <aside className={clsx("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-surface transition-[width] duration-200 lg:flex", mini ? "w-[68px]" : "w-[248px]")}>
        <div className={clsx("flex h-16 items-center", mini ? "justify-center" : "px-5")}><Link href="/" aria-label="FlowSync website">{mini ? <Logo /> : <Wordmark />}</Link></div>
        <NavLinks mini={mini} />
        <div className={clsx("flex items-center border-t p-3", mini ? "flex-col gap-1" : "gap-2")}>
          {!mini && <Link href="/app/settings" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[9px] p-1.5 hover:bg-sunken"><Avatar member={me} size={30} /><span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{me?.name}</span><span className="block text-xs text-muted">Settings</span></span></Link>}
          {mini && <Link href="/app/settings" aria-label="Settings"><Avatar member={me} size={30} /></Link>}
          <IconButton label={mini ? "Expand sidebar" : "Collapse sidebar"} icon={mini ? PanelLeftOpen : PanelLeftClose} onClick={() => setPrefs({ sidebarCollapsed: !mini })} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-1.5 border-b bg-bg/92 px-3 backdrop-blur sm:px-6">
          <IconButton label="Open menu" icon={MenuIcon} size={20} className="lg:hidden" onClick={() => setNav(true)} />
          <Link href="/app" className="mr-1 lg:hidden" aria-label="Overview"><Logo size={28} /></Link>
          <button type="button" onClick={() => useUI.getState().setPalette(true)} className="flex h-10 items-center gap-2.5 rounded-[10px] text-sm text-muted transition-colors max-sm:size-9 max-sm:justify-center hover:text-ink sm:w-[280px] sm:border sm:bg-surface sm:px-3 sm:hover:border-line-strong" aria-label="Search the workspace">
            <Search size={17} aria-hidden /><span className="max-sm:hidden">Search</span><kbd className="ml-auto rounded border px-1.5 font-sans text-xs max-sm:hidden">/</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <Menu label="Create" align="end" className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-signal px-3.5 text-sm font-semibold text-[#14203a] transition-colors hover:bg-signal-hover" trigger={<><Plus size={17} strokeWidth={2.6} aria-hidden /><span className="max-sm:hidden">New</span></>}
              items={[{ label: "New task", icon: <ListChecks size={16} />, onSelect: () => useUI.getState().openTaskForm({}) }, { label: "New project", icon: <FolderPlus size={16} />, onSelect: () => useUI.getState().openProjectForm({}) }]} />
            <ThemeToggle />
            <NoticeBell unread={unread} />
            <Menu label="Your account" align="end" header={me?.email} className="ml-1 rounded-full" trigger={<Avatar member={me} size={32} />}
              items={[{ label: "Profile and settings", icon: <Settings size={16} />, onSelect: () => router.push("/app/settings") }, { label: "Your profile card", icon: <Users size={16} />, onSelect: () => router.push(`/app/team?member=${ME}`) }, { label: "Back to website", icon: <Globe size={16} />, onSelect: () => router.push("/") }]} />
          </div>
        </header>
        <motion.main id="content" key={clean(path)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <Suspense fallback={<div className="skeleton h-72" />}>{children}</Suspense>
        </motion.main>
      </div>

      <Dialog open={nav} onClose={() => setNav(false)} title="Menu" kind="nav" hideTitle>
        <div className="-mx-5 flex h-full flex-col sm:-mx-6"><div className="px-5 pb-4"><Wordmark /></div><NavLinks onNavigate={() => setNav(false)} />
          <Link href="/app/settings" onClick={() => setNav(false)} className="mx-3 mt-3 flex items-center gap-2.5 rounded-[9px] p-2 hover:bg-sunken"><Avatar member={me} size={30} /><span className="text-sm font-semibold">Settings</span></Link></div>
      </Dialog>
      <Suspense fallback={null}><TaskDrawer /></Suspense>
      <Palette />
      <TaskFormHost />
      <ProjectFormHost />
      <Confirm />
      <Toasts />
    </div>
  );
}

function NoticeBell({ unread }: { unread: number }) {
  const { notices, readNotice, readAll } = useStore();
  const router = useRouter();
  const pop = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={btn} type="button" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} title="Notifications" onClick={() => {
        pop.current?.togglePopover();
        const r = btn.current!.getBoundingClientRect(), p = pop.current!;
        p.style.top = `${r.bottom + 8}px`; p.style.left = `${Math.max(8, r.right - p.offsetWidth)}px`;
      }} className="relative grid size-9 place-items-center rounded-[9px] text-muted transition-colors hover:bg-sunken hover:text-ink">
        <Bell size={18} aria-hidden />{unread > 0 && <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full border-2 border-bg bg-[#e5533d]" />}
      </button>
      <div ref={pop} popover="auto" aria-label="Notifications" className="menu fixed m-0 w-[min(380px,calc(100vw-16px))] rounded-[14px] border bg-raised p-0 shadow-panel">
        <div className="flex items-center justify-between border-b px-4 py-3"><h2 className="text-sm font-semibold">Notifications</h2>{unread > 0 && <button type="button" className="text-[13px] font-semibold text-link hover:underline" onClick={readAll}>Mark all as read</button>}</div>
        {notices.length === 0 ? <p className="px-4 py-8 text-center text-sm text-muted">You are all caught up.</p> : (
          <ul className="scroll-thin max-h-[360px] overflow-y-auto p-1.5">{notices.slice(0, 6).map((n) => (
            <li key={n.id}><button type="button" className="flex w-full gap-3 rounded-[9px] p-2.5 text-left hover:bg-sunken" onClick={() => { readNotice(n.id); pop.current?.hidePopover(); router.push(n.href); }}>
              <span className={clsx("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-link")} /><span className="min-w-0"><span className="block text-sm font-medium">{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span><span className="block truncate text-[13px] text-muted">{n.body}</span><span className="text-xs text-muted">{ago(n.at)}</span></span></button></li>
          ))}</ul>
        )}
        <Link href="/app/notifications" onClick={() => pop.current?.hidePopover()} className="block border-t px-4 py-3 text-center text-[13px] font-semibold text-link hover:underline">See all notifications</Link>
      </div>
    </>
  );
}

function Confirm() {
  const c = useUI((s) => s.confirm);
  const last = useRef(c);
  if (c) last.current = c;
  const v = last.current;
  const close = () => useUI.getState().ask(null);
  return (
    <Dialog open={!!c} onClose={close} title={v?.title ?? "Confirm"} footer={<><Button onClick={close}>Keep it</Button><Button variant="danger" onClick={() => { close(); v?.run(); }}>{v?.confirm}</Button></>}>
      <p className="text-sm text-muted">{v?.body}</p>
    </Dialog>
  );
}

function Toasts() {
  const { toasts, dismiss } = useUI();
  const ref = useRef<HTMLDivElement>(null);
  // Re-opening the popover keeps messages above any open dialog.
  useEffect(() => { const p = ref.current; if (!p) return; if (p.matches(":popover-open")) p.hidePopover(); if (toasts.length) p.showPopover(); }, [toasts.length]);
  return (
    <div ref={ref} popover="manual" role="status" aria-live="polite" className="fixed inset-auto bottom-5 left-1/2 m-0 w-[min(440px,calc(100vw-24px))] -translate-x-1/2 overflow-visible border-0 bg-transparent p-0">
      <div className="grid gap-2"><AnimatePresence initial={false}>{toasts.map((t) => (
        <motion.div layout key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="flex items-center gap-3 rounded-[12px] bg-ink py-2 pr-2 pl-4 text-sm font-medium text-bg shadow-panel">
          <span className="flex-1 py-1">{t.message}</span>
          {t.action && <button type="button" className="rounded-[8px] px-2.5 py-1.5 font-bold underline underline-offset-4 hover:no-underline" onClick={() => { t.action!.run(); dismiss(t.id); }}>{t.action.label}</button>}
          <button type="button" aria-label="Dismiss message" className="grid size-8 place-items-center rounded-[8px] opacity-70 hover:opacity-100" onClick={() => dismiss(t.id)}><X size={16} aria-hidden /></button>
        </motion.div>
      ))}</AnimatePresence></div>
    </div>
  );
}

function Palette() {
  const { palette, setPalette } = useUI();
  return <Dialog open={palette} onClose={() => setPalette(false)} title="Search the workspace" hideTitle wide><PaletteBody close={() => setPalette(false)} /></Dialog>;
}

function PaletteBody({ close }: { close: () => void }) {
  const { projects, tasks, members } = useStore();
  const router = useRouter();
  const openTask = useOpenTask();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const has = (...v: string[]) => v.some((x) => x.toLowerCase().includes(s));
    type R = { id: string; group: string; label: string; meta?: string; icon: ReactNode; run: () => void };
    const pages: R[] = [...NAV, { href: "/app/settings", label: "Settings", icon: Settings }].filter((n) => !s || has(n.label)).map((n) => ({ id: n.href, group: "Go to", label: n.label, icon: <n.icon size={17} />, run: () => router.push(n.href) }));
    const actions: R[] = [{ label: "New task", icon: ListChecks, run: () => useUI.getState().openTaskForm({}) }, { label: "New project", icon: FolderPlus, run: () => useUI.getState().openProjectForm({}) }].filter((a) => !s || has(a.label)).map((a) => ({ id: a.label, group: "Create", label: a.label, icon: <a.icon size={17} />, run: a.run }));
    if (!s) return [...actions, ...pages];
    return [
      ...tasks.filter((t) => has(t.title, t.key, ...t.tags)).slice(0, 7).map((t): R => ({ id: t.id, group: "Tasks", label: t.title, meta: t.key, icon: <StatusIcon status={t.status} />, run: () => openTask(t.id) })),
      ...projects.filter((p) => has(p.name, p.key, p.summary)).slice(0, 5).map((p): R => ({ id: p.id, group: "Projects", label: p.name, icon: <i className="h-1.5 w-4 rounded-full" style={{ background: `var(--${p.color})` }} />, run: () => router.push(`/app/projects/view?id=${p.id}`) })),
      ...members.filter((m) => has(m.name, m.title)).slice(0, 5).map((m): R => ({ id: m.id, group: "People", label: m.name, meta: m.title, icon: <Avatar member={m} size={20} />, run: () => router.push(`/app/team?member=${m.id}`) })),
      ...actions, ...pages,
    ];
  }, [q, projects, tasks, members, router, openTask]);
  const go = (i: number) => { const r = results[i]; if (!r) return; close(); r.run(); };
  useEffect(() => { list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: "nearest" }); }, [at]);

  return (
    <div className="-mt-3">
      <div className="flex items-center gap-3 pr-10"><Search size={19} className="text-muted" aria-hidden />
        <input data-autofocus role="combobox" aria-expanded aria-controls="palette-list" aria-activedescendant={results[at] ? `pal-${at}` : undefined} aria-label="Search tasks, projects and people" className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted" placeholder="Search tasks, projects and people"
          value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % Math.max(1, results.length)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setAt((at - 1 + results.length) % Math.max(1, results.length)); }
            if (e.key === "Enter") { e.preventDefault(); go(at); }
          }} /></div>
      <ul id="palette-list" ref={list} role="listbox" aria-label="Results" className="mt-2 border-t pt-2">
        {results.length === 0 && <li className="px-2 py-10 text-center text-sm text-muted">Nothing matches "{q}". Try a shorter word.</li>}
        {results.map((r, i) => (
          <li key={r.group + r.id} role="presentation">
            {(i === 0 || results[i - 1].group !== r.group) && <p className="px-2.5 pt-3 pb-1 text-[13px] text-muted">{r.group}</p>}
            <div id={`pal-${i}`} data-i={i} role="option" aria-selected={i === at} onMouseMove={() => setAt(i)} onClick={() => go(i)} className={clsx("flex h-10 cursor-pointer items-center gap-3 rounded-[9px] px-2.5 text-sm", i === at && "bg-sunken")}>
              <span className="grid w-5 place-items-center text-muted">{r.icon}</span><span className="truncate font-medium">{r.label}</span>{r.meta && <span className="ml-auto shrink-0 text-[13px] text-muted">{r.meta}</span>}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
