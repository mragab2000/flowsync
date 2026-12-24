"use client";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { daysBetween, today } from "@/lib/date";
import { projectProgress } from "@/lib/store";
import type { Project, Task } from "@/lib/types";
import type { MapLine } from "../line-map";

/** Opens the task drawer on whatever page you are on, and keeps the address shareable. */
export function useOpenTask() {
  const router = useRouter();
  const path = usePathname();
  return useCallback((id: string | null) => {
    const q = new URLSearchParams(window.location.search);
    if (id) q.set("task", id); else q.delete("task");
    const s = q.toString();
    const to = `${path}${s ? `?${s}` : ""}`;
    if (id) router.push(to, { scroll: false }); else router.replace(to, { scroll: false });
  }, [router, path]);
}

export function toMapLines(projects: Project[], tasks: Task[]): MapLine[] {
  const t = today();
  return projects.map((p) => ({
    id: p.id, name: p.name, color: p.color, status: p.status, percent: projectProgress(p.id, tasks).percent,
    start: daysBetween(t, p.start), due: daysBetween(t, p.due),
    stops: p.milestones.map((m) => ({ name: m.name, day: daysBetween(t, m.date), done: m.done })),
  }));
}
