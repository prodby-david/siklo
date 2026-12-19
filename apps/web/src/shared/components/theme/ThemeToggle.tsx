"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/shared/lib/utils";
import { switchThemeSmoothly } from "@/shared/utils/switchThemeSmoothly";

interface ThemeToggleProps {
  showLabel?: boolean;
  isCollapsed?: boolean;
  variant?: "icon" | "full" | "segmented";
  className?: string;
}

const emptySubscribe = () => () => {};

export default function ThemeToggle({
  showLabel = false,
  isCollapsed = false,
  variant = "icon",
  className = "",
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const effectiveVariant =
    variant !== "icon" ? variant : showLabel ? "full" : "icon";

  if (!mounted) {
    if (effectiveVariant === "segmented") {
      return (
        <div
          className={`h-9 w-full rounded-sm border border-neutral-border bg-surface-sunken ${className}`}
        />
      );
    }
    return (
      <div
        className={
          !isCollapsed && effectiveVariant === "full" ? "h-10 w-full" : "h-9 w-9"
        }
      />
    );
  }

  const isDark = resolvedTheme === "dark";
  const handleSelectTheme = (nextTheme: "light" | "dark") => {
    switchThemeSmoothly(nextTheme, resolvedTheme, setTheme);
  };
  const nextTheme = isDark ? "light" : "dark";
  const toggleAriaLabel = isDark ? "Switch to light mode" : "Switch to dark mode";
  const themeIcon = isDark ? (
    <Sun className="h-4 w-4 text-warning" />
  ) : (
    <Moon className="h-4 w-4 text-brand-accent" />
  );

  if (effectiveVariant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Theme switcher"
        className={`grid grid-cols-2 gap-1 rounded-sm border border-neutral-border bg-surface-sunken p-1 ${className}`}
      >
        <button
          type="button"
          onClick={() => handleSelectTheme("light")}
          aria-label="Switch to light mode"
          aria-pressed={!isDark}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.98] ${
            !isDark
              ? "bg-card text-foreground shadow-surface"
              : "text-neutral-subtext hover:bg-card/40 hover:text-foreground"
          }`}
        >
          <Sun className="h-3.5 w-3.5 text-warning" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTheme("dark")}
          aria-label="Switch to dark mode"
          aria-pressed={isDark}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.98] ${
            isDark
              ? "bg-card text-foreground shadow-surface"
              : "text-neutral-subtext hover:bg-card/40 hover:text-foreground"
          }`}
        >
          <Moon className="h-3.5 w-3.5 text-brand-accent" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  if (effectiveVariant === "full" && !isCollapsed) {
    return (
      <button
        type="button"
        onClick={() => handleSelectTheme(nextTheme)}
        aria-label={toggleAriaLabel}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-sm px-3.5 py-2.5 text-sm font-medium text-foreground/80 transition-[background-color,color,transform] duration-150 hover:bg-surface-sunken/80 hover:text-foreground active:scale-[0.99]",
          className,
        )}
      >
        <div className="flex h-5 w-5 shrink-0 items-center justify-center">
          {themeIcon}
        </div>
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => handleSelectTheme(nextTheme)}
      aria-label={toggleAriaLabel}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cn(
        "relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-sm border border-neutral-border/80 bg-transparent text-foreground/85 transition-[background-color,border-color,color,transform] duration-150 hover:border-neutral-border-strong hover:bg-surface-sunken/80 active:scale-[0.95]",
        className,
      )}
    >
      {themeIcon}
    </button>
  );
}
