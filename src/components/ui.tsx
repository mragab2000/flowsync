"use client";
import clsx from "clsx";
import { Check, ChevronDown, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { LineColor, Member } from "@/lib/types";

export const cv = (c: LineColor) => `var(--${c})`;

/* ---------- Buttons ---------- */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "ink";
type Size = "sm" | "md" | "lg";
export const buttonClass = (variant: Variant = "secondary", size: Size = "md", extra?: string) =>
  clsx(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[background,transform,border-color,color] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100",
    size === "sm" && "h-9 rounded-[9px] px-3 text-[13px]",
    size === "md" && "h-10 rounded-[10px] px-4 text-sm",
    size === "lg" && "h-13 rounded-[13px] px-6 text-base",
    variant === "primary" && "bg-signal text-[#14203a] hover:bg-signal-hover",
    variant === "ink" && "bg-ink text-bg hover:opacity-90",
    variant === "secondary" && "border border-line bg-surface text-ink hover:border-line-strong",
    variant === "ghost" && "text-muted hover:bg-sunken hover:text-ink",
    variant === "danger" && "bg-[#c93320] text-white hover:bg-[#ae2a19]",
    extra,
  );

export function Button({ variant, size, className, type = "button", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...p} />;
}
export function ButtonLink({ href, variant, size, className, children }: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode }) {
  return <Link href={href} className={buttonClass(variant, size, className)}>{children}</Link>;
}
export function IconButton({ label, icon: Icon, className, size = 18, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; size?: number }) {
  return (
    <button type="button" aria-label={label} title={label} className={clsx("grid size-9 shrink-0 place-items-center rounded-[9px] text-muted transition-colors hover:bg-sunken hover:text-ink", className)} {...p}>
      <Icon size={size} aria-hidden />
    </button>
  );
}

/* ---------- Dialog and drawer ---------- */
export function Dialog({ open, onClose, title, description, children, footer, kind = "dialog", wide, hideTitle }: {
  open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; footer?: ReactNode; kind?: "dialog" | "drawer" | "nav"; wide?: boolean; hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); (d.querySelector<HTMLElement>("[data-autofocus]") ?? d).focus(); }
    if (!open && d.open) d.close();
    if (!open) {
      const t = setTimeout(() => setShown(false), 260);
      return () => clearTimeout(t);
    }
  }, [open, shown]);
  if (!shown) return null;
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      className={clsx(
        "bg-surface p-0 shadow-panel outline-none",
        kind === "dialog" && ["dlg max-h-[min(88dvh,820px)] w-[calc(100vw-24px)] rounded-[18px] border", wide ? "max-w-[720px]" : "max-w-[520px]", hideTitle ? "mx-auto mt-[10vh]" : "m-auto"],
        kind === "drawer" && "drawer my-0 mr-0 ml-auto h-dvh w-full max-w-[560px] border-l",
        kind === "nav" && "nav-drawer my-0 mr-auto ml-0 h-dvh w-[290px] border-r",
      )}
    >
      <div className={clsx("flex flex-col", kind === "dialog" ? "max-h-[min(88dvh,820px)]" : "h-full")}>
        <header className={clsx("flex items-start justify-between gap-4", hideTitle ? "absolute top-4 right-5 z-10" : "px-5 pt-5 pb-3 sm:px-6")}>
          <div className={clsx(hideTitle && "sr-only")}>
            <h2 id={id} className="heading text-xl">{title}</h2>
            {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
          </div>
          <IconButton label="Close" icon={X} onClick={onClose} className={clsx("-mr-2 ml-auto", !hideTitle && "-mt-1.5")} />
        </header>
        <div className={clsx("scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6", hideTitle && "pt-5")}>{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t px-5 py-4 sm:px-6">{footer}</footer>}
      </div>
    </dialog>
  );
}

/* ---------- Menu ---------- */
export interface MenuItem { label: string; icon?: ReactNode; onSelect: () => void; checked?: boolean; danger?: boolean }

export function Menu({ trigger, items, label, className, align = "start", header }: {
  trigger: ReactNode; items: MenuItem[]; label: string; className?: string; align?: "start" | "end"; header?: string;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const radio = items.some((i) => i.checked !== undefined);

  const show = () => {
    const p = pop.current, b = btn.current;
    if (!p || !b) return;
    p.showPopover();
    const r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
    const left = align === "end" ? r.right - w : r.left;
    p.style.left = `${Math.max(8, Math.min(left, innerWidth - w - 8))}px`;
    p.style.top = `${r.bottom + 6 + h > innerHeight - 8 && r.top - h - 6 > 8 ? r.top - h - 6 : r.bottom + 6}px`;
    const nodes = p.querySelectorAll<HTMLElement>("[data-item]");
    (p.querySelector<HTMLElement>('[aria-checked="true"]') ?? nodes[0])?.focus();
  };
  const hide = useCallback(() => { if (pop.current?.matches(":popover-open")) pop.current.hidePopover(); }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!(e.target instanceof Node && pop.current?.contains(e.target))) hide(); };
    addEventListener("scroll", close, true);
    addEventListener("resize", hide);
    return () => { removeEventListener("scroll", close, true); removeEventListener("resize", hide); };
  }, [open, hide]);

  const keys = (e: React.KeyboardEvent) => {
    const nodes = [...(pop.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])];
    const i = nodes.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); nodes[(n + nodes.length) % nodes.length]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(nodes.length - 1);
    else if (e.key === "Tab") hide();
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); btn.current?.focus(); }
  };

  return (
    <>
      <button ref={btn} type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={label} className={className}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (open) hide(); else show(); }}>
        {trigger}
      </button>
      <div ref={pop} id={id} popover="auto" role="menu" aria-label={label} onKeyDown={keys} onToggle={(e) => setOpen((e as unknown as ToggleEvent).newState === "open")}
        onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}
        className="menu scroll-thin fixed m-0 max-h-[320px] min-w-[190px] overflow-y-auto rounded-[12px] border bg-raised p-1.5 text-left shadow-panel">
        {header && <p className="px-2.5 pt-1.5 pb-1 text-xs text-muted">{header}</p>}
        {items.map((it, i) => (
          <button key={it.label + i} type="button" data-item role={radio ? "menuitemradio" : "menuitem"} aria-checked={radio ? !!it.checked : undefined} tabIndex={-1}
            className={clsx("flex min-h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-sm outline-none hover:bg-sunken focus:bg-sunken", it.danger && "text-danger")}
            onClick={() => { hide(); btn.current?.focus(); it.onSelect(); }}>
            {it.icon}<span className="flex-1 truncate">{it.label}</span>{it.checked && <Check size={16} aria-hidden />}
          </button>
        ))}
      </div>
    </>
  );
}

export function FilterMenu({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string; icon?: ReactNode }[]; onChange: (v: string) => void }) {
  const current = options.find((o) => o.value === value) ?? options[0];
  const active = value !== options[0].value;
  return (
    <Menu label={`${label}: ${current.label}`} className={clsx("inline-flex h-9 items-center gap-1.5 rounded-[9px] border px-3 text-[13px] font-medium transition-colors", active ? "border-ink bg-ink text-bg" : "bg-surface hover:border-line-strong")}
      trigger={<><span className="max-w-[150px] truncate">{active ? current.label : label}</span><ChevronDown size={14} aria-hidden /></>}
      items={options.map((o) => ({ label: o.label, icon: o.icon, checked: o.value === value, onSelect: () => onChange(o.value) }))} />
  );
}

/* ---------- Form parts ---------- */
export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: (p: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">{label}</label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-d` : undefined })}
      {(error || hint) && <p id={`${id}-d`} className={clsx("mt-1.5 text-[13px]", error ? "text-danger" : "text-muted")}>{error ?? hint}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-6 py-3 text-left">
      <span><span className="block text-sm font-medium">{label}</span>{hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}</span>
      <span className={clsx("flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors", checked ? "bg-ok" : "bg-line-strong")}>
        <span className={clsx("size-5 rounded-full bg-white transition-transform dark:bg-[#0d1424]", checked && "translate-x-5")} />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label, id }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: LucideIcon }[]; label: string; id: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-[10px] bg-sunken p-1"
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const i = (options.findIndex((o) => o.value === value) + d + options.length) % options.length;
        onChange(options[i].value);
        (e.currentTarget.children[i] as HTMLElement).focus();
      }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => onChange(o.value)} className={clsx("relative flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-semibold whitespace-nowrap", on ? "text-ink" : "text-muted hover:text-ink")}>
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-[7px] bg-raised shadow-[0_1px_3px_rgb(20_32_58/0.15)]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            {o.icon && <o.icon size={15} className="relative" aria-hidden />}<span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- People ---------- */
export function Avatar({ member, size = 28, ring }: { member?: Pick<Member, "name" | "color" | "pending"> | null; size?: number; ring?: boolean }) {
  if (!member) return <span className="grid shrink-0 place-items-center rounded-full border border-dashed border-line-strong" style={{ width: size, height: size }} role="img" aria-label="Nobody assigned" title="Nobody assigned" />;
  const initials = member.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span role="img" aria-label={member.name} title={member.name} className={clsx("grid shrink-0 place-items-center rounded-full font-bold select-none", ring && "ring-2 ring-surface", member.pending && "opacity-60")}
      style={{ width: size, height: size, fontSize: Math.max(9.5, size * 0.37), background: `color-mix(in srgb, ${cv(member.color)} 24%, var(--surface))`, color: `color-mix(in srgb, ${cv(member.color)} 45%, var(--ink))` }}>
      {initials}
    </span>
  );
}
export function AvatarStack({ members, max = 4, size = 26 }: { members: Member[]; max?: number; size?: number }) {
  return (
    <span className="flex -space-x-1">
      {members.slice(0, max).map((m) => <Avatar key={m.id} member={m} size={size} ring />)}
      {members.length > max && <span className="grid place-items-center rounded-full bg-sunken text-[11px] font-semibold text-muted ring-2 ring-surface" style={{ width: size, height: size }}>+{members.length - max}</span>}
    </span>
  );
}

/* ---------- States ---------- */
export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-sunken text-muted"><Icon size={22} aria-hidden /></span>
      <h3 className="heading mt-4 text-lg">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
