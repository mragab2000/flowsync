import { addDays, today } from "./date";
import type { Activity, LineColor, Member, Notice, Prefs, Priority, Project, ProjectStatus, Task, TaskStatus } from "./types";

/** Sample workspace. Dates are stored as day offsets, so it always looks current. */

export const ME = "salma";

export const MEMBERS: Member[] = [
  { id: "salma", name: "Salma Farouk", title: "Product lead", email: "salma@northlight.example", color: "l1", access: "Owner", presence: "available", location: "Cairo", bio: "Runs product at Northlight. Keeps the plan short and the feedback loops shorter." },
  { id: "jonas", name: "Jonas Weber", title: "Engineering manager", email: "jonas@northlight.example", color: "l3", access: "Admin", presence: "focus", location: "Berlin", bio: "Looks after the platform team and every release train that leaves the building." },
  { id: "priya", name: "Priya Raman", title: "Senior product designer", email: "priya@northlight.example", color: "l4", access: "Member", presence: "available", location: "Bengaluru", bio: "Owns the design system and the first five minutes of the product." },
  { id: "tomas", name: "Tomás Oliveira", title: "Frontend engineer", email: "tomas@northlight.example", color: "l2", access: "Member", presence: "available", location: "Porto", bio: "Builds interfaces that stay quick on slow phones." },
  { id: "aiko", name: "Aiko Tanaka", title: "Quality engineer", email: "aiko@northlight.example", color: "l6", access: "Member", presence: "away", location: "Osaka", bio: "Finds the edge case before a customer does." },
  { id: "daniel", name: "Daniel Okafor", title: "Marketing manager", email: "daniel@northlight.example", color: "l5", access: "Member", presence: "available", location: "Lagos", bio: "Plans launches backwards from the day people should care." },
  { id: "elena", name: "Elena Petrova", title: "UX researcher", email: "elena@northlight.example", color: "l3", access: "Member", presence: "focus", location: "Sofia", bio: "Talks to six customers a week and writes down what they actually said." },
  { id: "marcus", name: "Marcus Hale", title: "Operations contractor", email: "marcus@haleops.example", color: "l1", access: "Guest", presence: "away", location: "Bristol", bio: "Helps with billing, vendors and the things nobody else wants to own." },
];

export interface SeedProject {
  id: string; key: string; name: string; summary: string; color: LineColor; status: ProjectStatus;
  start: number; due: number; leadId: string; memberIds: string[]; milestones: [name: string, day: number, done: boolean][];
}

export const PROJECTS: SeedProject[] = [
  { id: "mobile", key: "MOB", name: "Mobile app 2.0", summary: "A faster app that works offline, with a new home screen and simpler sharing.", color: "l1", status: "active", start: -30, due: 21, leadId: "jonas", memberIds: ["jonas", "tomas", "priya", "aiko", "salma"], milestones: [["Scope agreed", -26, true], ["Offline sync", -7, true], ["Beta build", 6, false], ["Store release", 21, false]] },
  { id: "website", key: "WEB", name: "Website relaunch", summary: "New story, new pages and a pricing page people can understand in one read.", color: "l2", status: "at-risk", start: -24, due: 7, leadId: "salma", memberIds: ["salma", "priya", "tomas", "daniel"], milestones: [["Copy signed off", -15, true], ["Design complete", -3, true], ["Content in place", 3, false], ["Go live", 7, false]] },
  { id: "onboarding", key: "ONB", name: "Customer onboarding", summary: "Get a new team from first visit to first finished project within a day.", color: "l3", status: "active", start: -12, due: 30, leadId: "priya", memberIds: ["priya", "elena", "salma", "tomas"], milestones: [["Interviews done", -4, true], ["Prototype tested", 10, false], ["Rollout to all", 30, false]] },
  { id: "research", key: "RES", name: "Research library", summary: "One searchable place for interviews, surveys and support themes.", color: "l4", status: "paused", start: -27, due: 25, leadId: "elena", memberIds: ["elena", "marcus"], milestones: [["Tagging model", -14, true], ["Import old studies", 9, false], ["Open to company", 25, false]] },
  { id: "campaign", key: "CMP", name: "Spring campaign", summary: "Three weeks of launch content across email, social and partner channels.", color: "l5", status: "planned", start: 4, due: 34, leadId: "daniel", memberIds: ["daniel", "priya", "salma"], milestones: [["Brief approved", 8, false], ["Assets ready", 22, false], ["Launch day", 34, false]] },
  { id: "billing", key: "BIL", name: "Billing migration", summary: "Move every account to the new invoicing system without a missed payment.", color: "l6", status: "done", start: -30, due: -4, leadId: "marcus", memberIds: ["marcus", "jonas", "aiko"], milestones: [["Accounts mapped", -24, true], ["Trial run", -13, true], ["All accounts moved", -4, true]] },
];

type T = [project: string, title: string, status: TaskStatus, priority: Priority, due: number | null, assignee: string | null, tags: string[], description: string, doneDay?: number];

const TASKS: T[] = [
  ["mobile", "Resolve sync conflicts when two people edit the same task", "doing", "urgent", 1, "jonas", ["sync"], "When both devices were offline, the newest edit wins for each field, not for the whole task. Show the older value in the history so nothing feels lost."],
  ["mobile", "Rebuild the home screen around today's work", "review", "high", 0, "tomas", ["interface"], "Three groups: due today, waiting on you, and recently finished. The screen should be useful before any network request returns."],
  ["mobile", "Test the beta on ten low-memory phones", "todo", "high", 5, "aiko", ["testing"], "Use the device list from the last release. Note start-up time and any screen that drops frames while scrolling."],
  ["mobile", "Write release notes for beta testers", "todo", "medium", 6, "salma", ["writing"], "Plain language, one screen long. Say what changed, what we want feedback on and how to send it."],
  ["mobile", "Add share links to project pages", "doing", "medium", 4, "tomas", ["interface"], "A link should open the app if it is installed and the web page if it is not."],
  ["mobile", "Reduce app size below 40 MB", "todo", "low", 12, "jonas", ["performance"], "Most of the weight is unused icon sets and two copies of the same font."],
  ["mobile", "Store edits while offline", "done", "urgent", -8, "jonas", ["sync"], "Queue changes on the device and replay them in order when the connection returns.", -8],
  ["mobile", "Agree the scope for version 2.0", "done", "high", -26, "salma", ["planning"], "One page with what is in, what is out and why.", -26],
  ["mobile", "Design the empty states", "done", "medium", -11, "priya", ["interface"], "Every empty screen should say what belongs there and offer the first step.", -12],
  ["mobile", "Set up automated screen tests", "done", "medium", -5, "aiko", ["testing"], "Cover the ten most used screens in both themes.", -4],

  ["website", "Rewrite the pricing page comparison", "doing", "urgent", -1, "salma", ["writing"], "Lead with the three questions people ask support most often. Put limits in the table, not in footnotes."],
  ["website", "Collect product screenshots in both themes", "review", "high", 0, "priya", ["design"], "Same sample workspace in every shot, so the story continues from page to page."],
  ["website", "Move 48 articles to the new blog", "doing", "high", 2, "daniel", ["content"], "Keep the old addresses working. Flag any article older than two years for review."],
  ["website", "Set up redirects for old addresses", "todo", "urgent", 4, "tomas", ["technical"], "Export the current list from search data first, then map each page to its closest match."],
  ["website", "Check every page with a keyboard and a screen reader", "todo", "high", 5, "aiko", ["testing"], "Start with the menu, the pricing switch and the contact form."],
  ["website", "Final proofread", "todo", "medium", 6, "daniel", ["writing"], "Two people, printed out, one pass for facts and one for typos."],
  ["website", "Sign off the homepage headline", "done", "high", -15, "salma", ["writing"], "Shortlist three, test with five customers, pick one.", -15],
  ["website", "Finish designs for all seven templates", "done", "high", -3, "priya", ["design"], "Phone and desktop, light and dark.", -3],
  ["website", "Build the new navigation", "done", "medium", -2, "tomas", ["interface"], "One level deep. Everything reachable without a hover.", -1],

  ["onboarding", "Prototype the first-project guide", "doing", "high", 3, "priya", ["design"], "Three steps at most: name it, add two people, add the first task. Skippable at every point."],
  ["onboarding", "Recruit eight teams for prototype tests", "review", "medium", 1, "elena", ["research"], "Mix of agencies and in-house teams, none of whom have used FlowSync before."],
  ["onboarding", "Write the welcome messages", "todo", "medium", 8, "salma", ["writing"], "Three short emails. Each one helps with a single step and says when the next will come."],
  ["onboarding", "Create four starter templates", "todo", "low", 14, "tomas", ["content"], "Client project, product launch, content calendar and hiring round."],
  ["onboarding", "Interview ten new customers", "done", "high", -5, "elena", ["research"], "Focus on the first hour. Where did they stop and what were they looking for?", -5],
  ["onboarding", "Map the first-day journey", "done", "medium", -2, "priya", ["research"], "From invitation to first finished task, with drop-off at each step.", -2],

  ["research", "Import the 2025 interview notes", "doing", "medium", 9, "elena", ["content"], "Remove personal details before anything is uploaded."],
  ["research", "Decide who can edit tags", "todo", "low", 15, "marcus", ["planning"], "Open editing gets messy, closed editing gets ignored. Propose a middle way."],
  ["research", "Agree the tagging model", "done", "medium", -14, "elena", ["planning"], "Two levels: topic and product area.", -14],

  ["campaign", "Draft the campaign brief", "todo", "high", 7, "daniel", ["planning"], "Who it is for, the one thing they should remember and how we will know it worked."],
  ["campaign", "Shortlist partner newsletters", "todo", "medium", 10, "daniel", ["research"], "Up to eight, with audience size and past results where we have them."],
  ["campaign", "Sketch three visual directions", "todo", "medium", 13, "priya", ["design"], "Quick and rough. We choose one before anyone polishes anything."],

  ["billing", "Match every account to its new record", "done", "high", -24, "marcus", ["technical"], "Accounts with two currencies need a manual check.", -24],
  ["billing", "Run a trial month with 20 accounts", "done", "urgent", -13, "jonas", ["testing"], "Compare both invoices line by line.", -13],
  ["billing", "Move the remaining accounts", "done", "urgent", -4, "marcus", ["technical"], "Three batches on three mornings, with a pause after each.", -4],
  ["billing", "Close the old system", "done", "low", -4, "aiko", ["technical"], "Keep a read-only export for seven years.", -4],
];

const COMMENTS: Record<string, [author: string, minutesAgo: number, body: string][]> = {
  "Resolve sync conflicts when two people edit the same task": [
    ["aiko", 1500, "I can reproduce this every time with two phones in flight mode. Steps are in the test plan."],
    ["jonas", 260, "Per-field merge is working on my branch. Comments need a different rule because order matters there."],
  ],
  "Rebuild the home screen around today's work": [["priya", 95, "This is close. Could the \"waiting on you\" group collapse when it is empty? It looks like something failed to load."]],
  "Rewrite the pricing page comparison": [
    ["daniel", 420, "Support says the most common question is whether guests count as seats. Can that be the first row?"],
    ["salma", 180, "Yes, moving it to the top. New draft this afternoon."],
  ],
  "Move 48 articles to the new blog": [["daniel", 2900, "31 done. The older ones have broken images, so they are taking longer."]],
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

export const DEFAULT_PREFS: Prefs = {
  sidebarCollapsed: false,
  weekStart: "monday",
  projectView: "grid",
  density: "comfortable",
  plan: "free",
  billing: "yearly",
  notify: { assigned: true, comment: true, project: true, team: true },
};

export function buildSeed() {
  const t = today();
  const d = (n: number) => addDays(t, n);
  const projects: Project[] = PROJECTS.map((p) => ({
    ...p,
    start: d(p.start),
    due: d(p.due),
    milestones: p.milestones.map(([name, day, done], i) => ({ id: `${p.id}-m${i}`, name, date: d(day), done })),
  }));
  const count: Record<string, number> = {};
  const tasks: Task[] = TASKS.map(([projectId, title, status, priority, due, assigneeId, tags, description, doneDay], i) => {
    const key = PROJECTS.find((p) => p.id === projectId)!.key;
    count[key] = (count[key] ?? 0) + 1;
    return {
      id: `t${i + 1}`, key: `${key}-${count[key]}`, title, description, projectId, status, priority,
      due: due === null ? null : d(due), assigneeId, tags, order: i,
      comments: (COMMENTS[title] ?? []).map(([authorId, m, body], j) => ({ id: `t${i + 1}c${j}`, authorId, body, at: minutesAgo(m) })),
      createdAt: minutesAgo((30 + (i % 9)) * 1440),
      completedAt: doneDay === undefined ? null : minutesAgo(-doneDay * 1440 + 90),
    };
  });
  const id = (title: string) => tasks.find((x) => x.title.startsWith(title))!.id;
  const a = (actorId: string, m: number, kind: Activity["kind"], text: string, target: string, href: string): Activity => ({ id: `a${m}`, actorId, kind, text, target, href, at: minutesAgo(m) });
  const activity: Activity[] = [
    a("priya", 95, "comment", "commented on", "Rebuild the home screen around today's work", `/app/tasks?task=${id("Rebuild")}`),
    a("tomas", 130, "task", "moved to Review", "Rebuild the home screen around today's work", `/app/tasks?task=${id("Rebuild")}`),
    a("salma", 180, "comment", "commented on", "Rewrite the pricing page comparison", `/app/tasks?task=${id("Rewrite")}`),
    a("jonas", 260, "comment", "commented on", "Resolve sync conflicts when two people edit the same task", `/app/tasks?task=${id("Resolve")}`),
    a("elena", 340, "task", "moved to Review", "Recruit eight teams for prototype tests", `/app/tasks?task=${id("Recruit")}`),
    a("salma", 1290, "project", "marked as at risk", "Website relaunch", "/app/projects/view?id=website"),
    a("tomas", 1530, "task", "finished", "Build the new navigation", `/app/tasks?task=${id("Build the new nav")}`),
    a("priya", 2980, "task", "finished", "Map the first-day journey", `/app/tasks?task=${id("Map")}`),
    a("priya", 4420, "task", "finished", "Finish designs for all seven templates", `/app/tasks?task=${id("Finish designs")}`),
    a("marcus", 5860, "project", "marked as done", "Billing migration", "/app/projects/view?id=billing"),
    a("elena", 7300, "task", "finished", "Interview ten new customers", `/app/tasks?task=${id("Interview")}`),
    a("daniel", 8800, "project", "created", "Spring campaign", "/app/projects/view?id=campaign"),
    a("salma", 10200, "team", "changed access to Guest for", "Marcus Hale", "/app/team?member=marcus"),
  ];
  const notices: Notice[] = [
    { id: "n1", kind: "deadline", title: "The pricing page comparison is a day late", body: "Website relaunch goes live in 7 days.", href: `/app/tasks?task=${id("Rewrite")}`, at: minutesAgo(40), read: false },
    { id: "n2", kind: "comment", title: "Daniel commented on your task", body: "Support says the most common question is whether guests count as seats.", href: `/app/tasks?task=${id("Rewrite")}`, at: minutesAgo(420), read: false },
    { id: "n3", kind: "project", title: "Mobile app 2.0 reaches Beta build in 6 days", body: "Four tasks are still open before that stop.", href: "/app/projects/view?id=mobile", at: minutesAgo(700), read: false },
    { id: "n4", kind: "assigned", title: "Priya assigned you a task", body: "Write the welcome messages, due in 8 days.", href: `/app/tasks?task=${id("Write the welcome")}`, at: minutesAgo(1700), read: true },
    { id: "n5", kind: "project", title: "Billing migration is done", body: "Marcus moved the last accounts and closed the project.", href: "/app/projects/view?id=billing", at: minutesAgo(5860), read: true },
  ];
  return { members: MEMBERS.map((m) => ({ ...m })), projects, tasks, activity, notices, favorites: ["mobile", "website"], prefs: { ...DEFAULT_PREFS, notify: { ...DEFAULT_PREFS.notify } } };
}

/** Twelve months of finished and created tasks. The last month is replaced with live data in the app. */
export const MONTHLY: { done: number; created: number }[] = [
  { done: 41, created: 52 }, { done: 48, created: 50 }, { done: 45, created: 61 }, { done: 57, created: 58 },
  { done: 63, created: 60 }, { done: 59, created: 71 }, { done: 52, created: 49 }, { done: 68, created: 74 },
  { done: 74, created: 70 }, { done: 71, created: 83 }, { done: 82, created: 79 }, { done: 78, created: 88 },
];

/** Tasks each person finished in the last three months. Each month adds up to the matching MONTHLY total. */
export const MEMBER_MONTHS: Record<string, [number, number, number]> = {
  salma: [6, 7, 8], jonas: [13, 15, 14], priya: [11, 14, 12], tomas: [13, 13, 16], aiko: [10, 12, 10], daniel: [8, 9, 9], elena: [6, 8, 6], marcus: [4, 4, 3],
};

export const SEEDED = { tasks: TASKS.length, done: TASKS.filter((t) => t[2] === "done").length };

/** The sample projects as day offsets, safe to render on the server for the public site. */
export const SEED_LINES = [...PROJECTS].sort((a, b) => a.due - b.due).map((p) => {
  const l = TASKS.filter((t) => t[0] === p.id);
  return { id: p.id, name: p.name, color: p.color, status: p.status, start: p.start, due: p.due, percent: Math.round((l.filter((t) => t[2] === "done").length / l.length) * 100), stops: p.milestones.map(([name, day, done]) => ({ name, day, done })) };
});
