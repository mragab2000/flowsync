import type { PlanId } from "./types";

export interface Plan { id: PlanId; name: string; pitch: string; monthly: number; yearly: number; includes: string[] }
export const PLANS: Plan[] = [
  { id: "free", name: "Free", pitch: "For one person or a small side project.", monthly: 0, yearly: 0, includes: ["3 projects", "Up to 5 people", "Board, list and calendar", "30 days of activity"] },
  { id: "pro", name: "Pro", pitch: "For teams that run several projects at once.", monthly: 12, yearly: 9, includes: ["Unlimited projects", "Project lines with stops", "Analytics for every project", "Free guests on any project"] },
  { id: "business", name: "Business", pitch: "For companies with many teams and stricter rules.", monthly: 21, yearly: 17, includes: ["Everything in Pro", "Access levels per project", "Portfolio view across teams", "Unlimited activity history"] },
];
export const COMPARE: { group: string; rows: [label: string, free: string | boolean, pro: string | boolean, business: string | boolean][] }[] = [
  { group: "Work", rows: [["Do guests count as seats?", "Yes", "No, guests are free", "No, guests are free"], ["Projects", "3", "Unlimited", "Unlimited"], ["Tasks", "Unlimited", "Unlimited", "Unlimited"], ["Board, list and calendar", true, true, true], ["Project lines with stops", false, true, true], ["Starter templates", "4", "All", "All and your own"]] },
  { group: "Insight", rows: [["Activity history", "30 days", "1 year", "Unlimited"], ["Analytics", false, "Per project", "Across all teams"], ["Portfolio view", false, false, true]] },
  { group: "Team", rows: [["People", "Up to 5", "Unlimited", "Unlimited"], ["Access levels", "Basic", "Owner, Admin, Member, Guest", "Per project"], ["Support", "Help articles", "Email", "Email and onboarding call"]] },
];
