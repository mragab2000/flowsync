"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { setTheme, useIsDark, useTheme } from "@/lib/theme";
import { Menu } from "./ui";

export function ThemeToggle({ className = "grid size-9 place-items-center rounded-[9px] text-muted transition-colors hover:bg-sunken hover:text-ink" }: { className?: string }) {
  const theme = useTheme();
  const dark = useIsDark();
  return (
    <Menu label="Change theme" align="end" className={className} trigger={dark ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />}
      items={[
        { label: "Light", icon: <Sun size={16} />, checked: theme === "light", onSelect: () => setTheme("light") },
        { label: "Dark", icon: <Moon size={16} />, checked: theme === "dark", onSelect: () => setTheme("dark") },
        { label: "Match device", icon: <Monitor size={16} />, checked: theme === "system", onSelect: () => setTheme("system") },
      ]} />
  );
}
