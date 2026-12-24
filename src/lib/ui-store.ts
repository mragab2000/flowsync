"use client";
import { create } from "zustand";
import type { TaskStatus } from "./types";

export interface Toast { id: number; message: string; action?: { label: string; run: () => void } }
interface ConfirmOptions { title: string; body: string; confirm: string; run: () => void }

interface UI {
  toasts: Toast[];
  toast: (message: string, action?: Toast["action"]) => void;
  dismiss: (id: number) => void;
  confirm: ConfirmOptions | null;
  ask: (o: ConfirmOptions | null) => void;
  palette: boolean;
  setPalette: (v: boolean) => void;
  taskForm: { projectId?: string; status?: TaskStatus; due?: string } | null;
  openTaskForm: (v: UI["taskForm"]) => void;
  projectForm: { id?: string } | null;
  openProjectForm: (v: UI["projectForm"]) => void;
}

let n = 0;
export const useUI = create<UI>((set, get) => ({
  toasts: [],
  toast: (message, action) => {
    const id = ++n;
    set({ toasts: [...get().toasts.slice(-2), { id, message, action }] });
    setTimeout(() => get().dismiss(id), action ? 7000 : 4000);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  confirm: null,
  ask: (confirm) => set({ confirm }),
  palette: false,
  setPalette: (palette) => set({ palette }),
  taskForm: null,
  openTaskForm: (taskForm) => set({ taskForm }),
  projectForm: null,
  openProjectForm: (projectForm) => set({ projectForm }),
}));
