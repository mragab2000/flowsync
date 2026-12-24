"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "../marks";
import { ThemeToggle } from "../theme-toggle";
import { ButtonLink, Dialog, IconButton } from "../ui";

const NAV = [["/features", "Features"], ["/pricing", "Pricing"], ["/blog", "Blog"], ["/about", "About"], ["/faq", "FAQ"], ["/contact", "Contact"]] as const;

export function SiteHeader() {
  const path = usePathname().replace(/\/$/, "");
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-bg/90 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center gap-3 sm:gap-4">
        <Link href="/" aria-label="FlowSync home" className="sm:mr-4"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden lg:block"><ul className="flex">{NAV.map(([h, l]) => { const on = path === h || path.startsWith(`${h}/`); return (
          <li key={h}><Link href={h} aria-current={on ? "page" : undefined} className={clsx("relative block px-3.5 py-2 text-[15px] font-medium transition-colors", on ? "text-ink" : "text-muted hover:text-ink")}>{l}{on && <motion.span layoutId="site-nav" className="absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-signal" />}</Link></li>
        ); })}</ul></nav>
        <div className="ml-auto flex items-center gap-1.5"><ThemeToggle /><ButtonLink href="/app" variant="primary" className="max-sm:h-9 max-sm:px-3 max-sm:text-[13px]">Open the app</ButtonLink><IconButton label="Open menu" icon={MenuIcon} size={21} className="lg:hidden" onClick={() => setOpen(true)} /></div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Menu" kind="nav" hideTitle>
        <Wordmark />
        <ul className="mt-8 grid gap-1">{NAV.map(([h, l]) => <li key={h}><Link href={h} onClick={() => setOpen(false)} aria-current={path === h ? "page" : undefined} className="heading block rounded-[10px] py-2.5 text-2xl aria-[current]:underline aria-[current]:decoration-signal aria-[current]:decoration-4 aria-[current]:underline-offset-8">{l}</Link></li>)}</ul>
      </Dialog>
    </header>
  );
}

export function SiteFooter() {
  const cols: [string, [string, string][]][] = [
    ["Product", [["/features", "Features"], ["/pricing", "Pricing"], ["/faq", "FAQ"], ["/app", "Open the app"]]],
    ["Inside the app", [["/app/projects", "Projects"], ["/app/board", "Board"], ["/app/calendar", "Calendar"], ["/app/analytics", "Analytics"]]],
    ["FlowSync", [["/about", "About"], ["/blog", "Blog"], ["/contact", "Contact"]]],
  ];
  return (
    <footer className="border-t bg-surface">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div><Wordmark /><p className="mt-4 max-w-xs text-sm text-muted">Project management that shows where the work is going.</p></div>
        {cols.map(([t, l]) => <nav key={t} aria-label={t}><h2 className="text-sm font-semibold">{t}</h2><ul className="mt-3 grid gap-1">{l.map(([h, n]) => <li key={h}><Link href={h} className="inline-block py-1 text-sm text-muted hover:text-ink hover:underline">{n}</Link></li>)}</ul></nav>)}
      </div>
      <div className="wrap border-t py-6 text-[13px] text-muted"><p className="max-w-3xl">FlowSync is a design and frontend concept by Mahmoud Ragab. It has no server, takes no payments and saves your changes only in your browser. People, companies and figures are fictional.</p></div>
    </footer>
  );
}
