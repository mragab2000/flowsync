"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark" | "system";
const KEY = "flowsync-theme";
const listeners = new Set<() => void>();

function read(): Theme {
  try { return (localStorage.getItem(KEY) as Theme) || "system"; } catch { return "system"; }
}
function apply() {
  const t = read();
  const dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  listeners.forEach((l) => l());
}
export function setTheme(t: Theme) {
  try { localStorage.setItem(KEY, t); } catch { /* the theme still changes for this visit */ }
  if (read() === t) apply();
  else { document.documentElement.classList.toggle("dark", t === "dark"); listeners.forEach((l) => l()); }
}
function subscribe(l: () => void) {
  listeners.add(l);
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", apply);
  addEventListener("storage", apply);
  return () => { listeners.delete(l); mq.removeEventListener("change", apply); removeEventListener("storage", apply); };
}
export const useTheme = () => useSyncExternalStore(subscribe, read, () => "system" as Theme);
export const useIsDark = () => useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
