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
          className={`h-9 w-full rounded-sm bg-surface-sunken border border-neutral-border ${className}`}
        />
      );
    }
    return (
      <div
        className={
          isCollapsed
            ? "h-9 w-9"
            : effectiveVariant === "full"
              ? "h-10 w-full"
              : "h-9 w-9"
        }
      />
    );
  }

  const isDark = resolvedTheme === "dark";
  const handleSelectTheme = (nextTheme: "light" | "dark") => {
    switchThemeSmoothly(nextTheme, resolvedTheme, setTheme);
  };

  if (effectiveVariant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Theme switcher"
        className={`grid grid-cols-2 gap-1 p-1 rounded-sm bg-surface-sunken border border-neutral-border ${className}`}
      >
        <button
          type="button"
          onClick={() => handleSelectTheme("light")}
          aria-label="Switch to light mode"
          aria-pressed={!isDark}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-sm text-xs font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
            !isDark
              ? "bg-card text-foreground shadow-surface"
              : "text-neutral-subtext hover:text-foreground hover:bg-card/40"
          }`}
        >
          <Sun className="w-3.5 h-3.5 text-warning" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectTheme("dark")}
          aria-label="Switch to dark mode"
          aria-pressed={isDark}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-sm text-xs font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
            isDark
              ? "bg-card text-foreground shadow-surface"
              : "text-neutral-subtext hover:text-foreground hover:bg-card/40"
          }`}
        >
          <Moon className="w-3.5 h-3.5 text-brand-accent" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  if (isCollapsed) {
    return (
      <button
        type="button"
        onClick={() => handleSelectTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Light mode" : "Dark mode"}
        className={cn(
          "w-9 h-9 flex items-center justify-center rounded-sm text-foreground/85 bg-transparent border border-neutral-border/80 hover:border-neutral-border-strong hover:bg-surface-sunken/80 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] cursor-pointer overflow-hidden relative",
          className,
        )}
      >
        {isDark ? (
          <Sun className="w-4 h-4 text-warning" />
        ) : (
          <Moon className="w-4 h-4 text-brand-accent" />
        )}
      </button>
    );
  }

  if (effectiveVariant === "full") {
    return (
      <button
        type="button"
        onClick={() => handleSelectTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={cn(
          "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm font-medium text-foreground/80 hover:bg-surface-sunken/80 hover:text-foreground transition-[background-color,color,transform] duration-150 active:scale-[0.99] cursor-pointer",
          className,
        )}
      >
        <div className="w-5 h-5 flex items-center justify-center shrink-0">
          {isDark ? (
            <Sun className="w-4 h-4 text-warning" />
          ) : (
            <Moon className="w-4 h-4 text-brand-accent" />
          )}
        </div>
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => handleSelectTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-sm border border-neutral-border/80 bg-transparent text-foreground/85 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] hover:border-neutral-border-strong hover:bg-surface-sunken/80 cursor-pointer relative overflow-hidden",
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-warning" />
      ) : (
        <Moon className="h-4 w-4 text-brand-accent" />
      )}
    </button>
  );
}
