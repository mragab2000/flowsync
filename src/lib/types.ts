export type LineColor = "l1" | "l2" | "l3" | "l4" | "l5" | "l6";
export type ProjectStatus = "planned" | "active" | "at-risk" | "paused" | "done";
export type TaskStatus = "todo" | "doing" | "review" | "done";
export type Priority = "urgent" | "high" | "medium" | "low";
export type Access = "Owner" | "Admin" | "Member" | "Guest";

export interface Member {
  id: string;
  name: string;
  title: string;
  email: string;
  color: LineColor;
  access: Access;
  presence: "available" | "focus" | "away";
  location: string;
  bio: string;
  pending?: boolean;
}

export interface Milestone { id: string; name: string; date: string; done: boolean }

export interface Project {
  id: string;
  key: string;
  name: string;
  summary: string;
  color: LineColor;
  status: ProjectStatus;
  start: string;
  due: string;
  leadId: string;
  memberIds: string[];
  milestones: Milestone[];
}

export interface Comment { id: string; authorId: string; body: string; at: string }

export interface Task {
  id: string;
  key: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: Priority;
  due: string | null;
  assigneeId: string | null;
  tags: string[];
  comments: Comment[];
  order: number;
  createdAt: string;
  completedAt: string | null;
}

export interface Activity {
  id: string;
  actorId: string;
  kind: "task" | "project" | "comment" | "team";
  text: string;
  target: string;
  href: string;
  at: string;
}

export interface Notice {
  id: string;
  kind: "assigned" | "comment" | "deadline" | "project" | "team";
  title: string;
  body: string;
  href: string;
  at: string;
  read: boolean;
}

export type PlanId = "free" | "pro" | "business";

export interface Prefs {
  sidebarCollapsed: boolean;
  weekStart: "monday" | "sunday";
  projectView: "grid" | "list";
  density: "comfortable" | "compact";
  plan: PlanId;
  billing: "monthly" | "yearly";
  notify: { assigned: boolean; comment: boolean; project: boolean; team: boolean };
}
