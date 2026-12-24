import type { Metadata } from "next";
import { AppShell } from "@/components/app/shell";

export const metadata: Metadata = { title: { default: "Workspace", template: "%s | FlowSync" }, robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <AppShell>{children}</AppShell>; }
