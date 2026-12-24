export const DAY = 86_400_000;

export function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function fromISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(iso: string, n: number) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
export const today = () => toISO(new Date());
export function daysBetween(a: string, b: string) {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / DAY);
}
export function shortDate(iso: string) {
  const d = fromISO(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
}
export function longDate(iso: string) {
  return fromISO(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}
export function dueLabel(iso: string) {
  const n = daysBetween(today(), iso);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  if (n < 0) return `${-n} days late`;
  if (n < 7) return fromISO(iso).toLocaleDateString("en-GB", { weekday: "long" });
  return shortDate(iso);
}
/** The same label for use inside a sentence: "today", "on Wednesday", "3 days late", "14 Jan". */
export function dueText(iso: string) {
  const n = daysBetween(today(), iso);
  const l = dueLabel(iso);
  return n >= -1 && n <= 1 ? l.toLowerCase() : n > 1 && n < 7 ? `on ${l}` : l;
}
export function ago(at: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return shortDate(toISO(new Date(at)));
}
