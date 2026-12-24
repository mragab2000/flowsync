"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ME, DEFAULT_PREFS, buildSeed } from "./seed";
import { shortDate } from "./date";
import type { Access, Activity, Member, Notice, Prefs, Project, Task, TaskStatus } from "./types";

interface Data {
  members: Member[];
  projects: Project[];
  tasks: Task[];
  activity: Activity[];
  notices: Notice[];
  favorites: string[];
  prefs: Prefs;
}

type Snapshot = Partial<Data>;

interface Store extends Data {
  seeded: boolean;
  reset: () => void;
  restore: (s: Snapshot) => void;
  addProject: (p: Omit<Project, "id" | "key">) => string;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => Snapshot;
  toggleFavorite: (id: string) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
  addTask: (t: Pick<Task, "title" | "description" | "projectId" | "status" | "priority" | "due" | "assigneeId" | "tags">) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => Snapshot;
  moveTask: (id: string, status: TaskStatus, beforeId: string | null) => void;
  addComment: (taskId: string, body: string) => void;
  deleteComment: (taskId: string, commentId: string) => void;
  invite: (m: { name: string; email: string; access: Access; title: string }) => void;
  updateMember: (id: string, patch: Partial<Member>) => void;
  removeMember: (id: string) => Snapshot;
  readNotice: (id: string, read?: boolean) => void;
  readAll: () => void;
  removeNotice: (id: string) => Snapshot;
  setPrefs: (p: Partial<Prefs>) => void;
}

export const STATUS_NAME: Record<TaskStatus, string> = { todo: "To do", doing: "In progress", review: "Review", done: "Done" };
export const PROJECT_STATUS_NAME: Record<Project["status"], string> = { planned: "Planned", active: "On track", "at-risk": "At risk", paused: "Paused", done: "Done" };

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();
const taskHref = (id: string) => `/app/tasks?task=${id}`;
const projectHref = (id: string) => `/app/projects/view?id=${id}`;

const empty: Data = { members: [], projects: [], tasks: [], activity: [], notices: [], favorites: [], prefs: DEFAULT_PREFS };

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const log = (kind: Activity["kind"], text: string, target: string, href: string) => ({
        activity: [{ id: uid(), actorId: ME, kind, text, target, href, at: now() }, ...get().activity].slice(0, 200),
      });
      const notify = (on: keyof Prefs["notify"], n: Omit<Notice, "id" | "at" | "read">) =>
        get().prefs.notify[on] ? { notices: [{ ...n, id: uid(), at: now(), read: false }, ...get().notices].slice(0, 100) } : {};
      const first = (id: string | null) => get().members.find((m) => m.id === id)?.name.split(" ")[0] ?? "Nobody";

      return {
        ...empty,
        seeded: false,
        reset: () => set({ ...buildSeed(), seeded: true }),
        restore: (s) => set(s),

        addProject: (p) => {
          const id = uid();
          const base = p.name.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 3).padEnd(3, "X");
          const used = new Set(get().projects.map((x) => x.key));
          let key = base;
          for (let i = 2; used.has(key); i++) key = `${base.slice(0, 2)}${i}`;
          set({ projects: [{ ...p, id, key }, ...get().projects], ...log("project", "created", p.name, projectHref(id)) });
          return id;
        },
        updateProject: (id, patch) => {
          const old = get().projects.find((p) => p.id === id);
          if (!old) return;
          const next = { ...old, ...patch };
          const changed = patch.status && patch.status !== old.status;
          set({
            projects: get().projects.map((p) => (p.id === id ? next : p)),
            ...log("project", changed ? `marked as ${PROJECT_STATUS_NAME[next.status].toLowerCase()}` : "updated", next.name, projectHref(id)),
            ...(changed ? notify("project", { kind: "project", title: `${next.name} is now ${PROJECT_STATUS_NAME[next.status].toLowerCase()}`, body: `Changed from ${PROJECT_STATUS_NAME[old.status].toLowerCase()}. Due ${shortDate(next.due)}.`, href: projectHref(id) }) : {}),
          });
        },
        deleteProject: (id) => {
          const s = get();
          const snap: Snapshot = { projects: s.projects, tasks: s.tasks, favorites: s.favorites, activity: s.activity, notices: s.notices };
          const p = s.projects.find((x) => x.id === id);
          const gone = new Set(s.tasks.filter((t) => t.projectId === id).map((t) => taskHref(t.id)).concat(projectHref(id)));
          set({
            projects: s.projects.filter((x) => x.id !== id),
            tasks: s.tasks.filter((t) => t.projectId !== id),
            favorites: s.favorites.filter((f) => f !== id),
            notices: s.notices.filter((n) => !gone.has(n.href)),
            ...log("project", "deleted", p?.name ?? "a project", "/app/projects"),
          });
          return snap;
        },
        toggleFavorite: (id) => {
          const f = get().favorites;
          set({ favorites: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] });
        },
        toggleMilestone: (projectId, milestoneId) => {
          const p = get().projects.find((x) => x.id === projectId);
          const m = p?.milestones.find((x) => x.id === milestoneId);
          if (!p || !m) return;
          set({
            projects: get().projects.map((x) => (x.id === projectId ? { ...x, milestones: x.milestones.map((y) => (y.id === milestoneId ? { ...y, done: !y.done } : y)) } : x)),
            ...log("project", m.done ? `reopened the stop "${m.name}" on` : `reached the stop "${m.name}" on`, p.name, projectHref(p.id)),
          });
        },

        addTask: (t) => {
          const id = uid();
          const p = get().projects.find((x) => x.id === t.projectId);
          const n = Math.max(0, ...get().tasks.filter((x) => x.projectId === t.projectId).map((x) => Number(x.key.split("-")[1]) || 0)) + 1;
          const order = Math.min(0, ...get().tasks.map((x) => x.order)) - 1;
          set({
            tasks: [{ ...t, id, key: `${p?.key ?? "TSK"}-${n}`, comments: [], order, createdAt: now(), completedAt: t.status === "done" ? now() : null }, ...get().tasks],
            ...log("task", "created", t.title, taskHref(id)),
            ...(t.assigneeId ? notify("assigned", { kind: "assigned", title: t.assigneeId === ME ? "You assigned yourself a task" : `${first(t.assigneeId)} has a new task`, body: t.title, href: taskHref(id) }) : {}),
          });
          return id;
        },
        updateTask: (id, patch) => {
          const old = get().tasks.find((t) => t.id === id);
          if (!old) return;
          const next = { ...old, ...patch };
          const moved = patch.status && patch.status !== old.status;
          if (moved) next.completedAt = next.status === "done" ? now() : null;
          const reassigned = patch.assigneeId !== undefined && patch.assigneeId !== old.assigneeId;
          const text = moved ? (next.status === "done" ? "finished" : `moved to ${STATUS_NAME[next.status]}`) : reassigned ? (next.assigneeId ? `assigned ${first(next.assigneeId)} to` : "cleared the assignee of") : "updated";
          set({
            tasks: get().tasks.map((t) => (t.id === id ? next : t)),
            ...log("task", text, next.title, taskHref(id)),
            ...(reassigned && next.assigneeId ? notify("assigned", { kind: "assigned", title: next.assigneeId === ME ? "You picked up a task" : `${first(next.assigneeId)} has a new task`, body: next.title, href: taskHref(id) }) : {}),
          });
        },
        deleteTask: (id) => {
          const s = get();
          const snap: Snapshot = { tasks: s.tasks, activity: s.activity, notices: s.notices };
          const t = s.tasks.find((x) => x.id === id);
          set({ tasks: s.tasks.filter((x) => x.id !== id), notices: s.notices.filter((n) => n.href !== taskHref(id)), ...log("task", "deleted", t?.title ?? "a task", "/app/tasks") });
          return snap;
        },
        moveTask: (id, status, beforeId) => {
          const s = get();
          const t = s.tasks.find((x) => x.id === id);
          if (!t || beforeId === id) return;
          const column = s.tasks.filter((x) => x.status === status && x.id !== id).sort((a, b) => a.order - b.order);
          const at = beforeId ? column.findIndex((x) => x.id === beforeId) : -1;
          const index = at < 0 ? column.length : at;
          const prev = column[index - 1]?.order;
          const nextO = column[index]?.order;
          const order = prev === undefined ? (nextO ?? 0) - 1 : nextO === undefined ? prev + 1 : (prev + nextO) / 2;
          const moved = t.status !== status;
          set({
            tasks: s.tasks.map((x) => (x.id === id ? { ...x, status, order, completedAt: moved ? (status === "done" ? now() : null) : x.completedAt } : x)),
            ...(moved ? log("task", status === "done" ? "finished" : `moved to ${STATUS_NAME[status]}`, t.title, taskHref(id)) : {}),
          });
        },
        addComment: (taskId, body) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t) return;
          set({
            tasks: get().tasks.map((x) => (x.id === taskId ? { ...x, comments: [...x.comments, { id: uid(), authorId: ME, body, at: now() }] } : x)),
            ...log("comment", "commented on", t.title, taskHref(taskId)),
            ...notify("comment", { kind: "comment", title: "Your comment was added", body: `${t.key}: ${body}`, href: taskHref(taskId) }),
          });
        },
        deleteComment: (taskId, commentId) => set({ tasks: get().tasks.map((x) => (x.id === taskId ? { ...x, comments: x.comments.filter((c) => c.id !== commentId) } : x)) }),

        invite: ({ name, email, access, title }) => {
          const id = uid();
          const color = (["l1", "l2", "l3", "l4", "l5", "l6"] as const)[get().members.length % 6];
          set({
            members: [...get().members, { id, name, email, access, title: title || "New teammate", color, presence: "away", location: "Not set", bio: "Has not written an introduction yet.", pending: true }],
            ...log("team", "added an invitation for", name, `/app/team?member=${id}`),
            ...notify("team", { kind: "team", title: `${name} was added as invited`, body: `${access} access. This workspace is a concept, so no email is sent.`, href: `/app/team?member=${id}` }),
          });
        },
        updateMember: (id, patch) => {
          const m = get().members.find((x) => x.id === id);
          if (!m) return;
          const access = patch.access && patch.access !== m.access;
          set({
            members: get().members.map((x) => (x.id === id ? { ...x, ...patch } : x)),
            ...log("team", access ? `changed access to ${patch.access} for` : "updated the profile of", patch.name ?? m.name, `/app/team?member=${id}`),
            ...(access ? notify("team", { kind: "team", title: `${m.name} is now ${patch.access === "Owner" || patch.access === "Admin" ? "an" : "a"} ${patch.access}`, body: `Changed from ${m.access}.`, href: `/app/team?member=${id}` }) : {}),
          });
        },
        removeMember: (id) => {
          const s = get();
          const snap: Snapshot = { members: s.members, projects: s.projects, tasks: s.tasks, activity: s.activity };
          const m = s.members.find((x) => x.id === id);
          set({
            members: s.members.filter((x) => x.id !== id),
            projects: s.projects.map((p) => ({ ...p, memberIds: p.memberIds.filter((x) => x !== id), leadId: p.leadId === id ? ME : p.leadId })),
            tasks: s.tasks.map((t) => (t.assigneeId === id ? { ...t, assigneeId: null } : t)),
            ...log("team", "removed", m?.name ?? "a member", "/app/team"),
          });
          return snap;
        },

        readNotice: (id, read = true) => set({ notices: get().notices.map((n) => (n.id === id ? { ...n, read } : n)) }),
        readAll: () => set({ notices: get().notices.map((n) => ({ ...n, read: true })) }),
        removeNotice: (id) => {
          const snap = { notices: get().notices };
          set({ notices: get().notices.filter((n) => n.id !== id) });
          return snap;
        },
        setPrefs: (p) => set({ prefs: { ...get().prefs, ...p } }),
      };
    },
    {
      name: "flowsync-workspace",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<Store>;
        return { ...current, ...s, prefs: { ...DEFAULT_PREFS, ...s.prefs, notify: { ...DEFAULT_PREFS.notify, ...s.prefs?.notify } } };
      },
    },
  ),
);

/** Loads the saved workspace once, or creates the sample one. */
export async function loadWorkspace() {
  try {
    await useStore.persist.rehydrate();
  } catch {
    /* Storage is blocked or damaged: carry on with sample data for this visit. */
  }
  if (!useStore.getState().seeded) useStore.getState().reset();
}

export function projectProgress(projectId: string, tasks: Task[]) {
  const list = tasks.filter((t) => t.projectId === projectId);
  const done = list.filter((t) => t.status === "done").length;
  return { total: list.length, done, percent: list.length ? Math.round((done / list.length) * 100) : 0 };
}
