"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import CycleMilestoneSeal from "./CycleMilestoneSeal";

export interface PayoutCelebrationAccentProps {
  title: string;
  description?: string;
  badge?: string;
  surface?: "anchor" | "success" | "subtle";
  compact?: boolean;
  className?: string;
  children?: ReactNode;
}

const ACCENT_EASE = [0.16, 1, 0.3, 1] as const;

export default function PayoutCelebrationAccent({
  title,
  description,
  badge,
  surface = "success",
  compact = false,
  className,
  children,
}: PayoutCelebrationAccentProps) {
  const prefersReducedMotion = useReducedMotion();

  const surfaceStyles =
    surface === "anchor"
      ? "border-surface-inverse-border bg-white/[0.06] text-surface-inverse-foreground"
      : surface === "subtle"
        ? "border-brand-accent/25 bg-brand-accent-soft/60 text-foreground"
        : "border-success/30 bg-success-bg/85 text-foreground";

  const descriptionStyles =
    surface === "anchor" ? "text-surface-inverse-muted" : "text-neutral-subtext";

  const badgeStyles =
    surface === "anchor"
      ? "border-teal-400/30 bg-teal-400/12 text-teal-300"
      : "border-success/30 bg-card text-success";

  const arcColor =
    surface === "anchor"
      ? "text-teal-400/18"
      : surface === "subtle"
        ? "text-brand-accent/15"
        : "text-success/16";

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0.85, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: ACCENT_EASE }}
      className={cn(
        "relative overflow-hidden rounded-sm border",
        compact ? "px-3.5 py-3" : "px-4 py-3.5",
        surfaceStyles,
        className,
      )}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-7 -top-7 h-28 w-28 select-none",
          arcColor,
        )}
      >
        <circle cx="60" cy="60" r="26" stroke="currentColor" strokeWidth="1.25" />
        <circle
          cx="60"
          cy="60"
          r="40"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 5"
        />
        <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <CycleMilestoneSeal
            size={compact ? 26 : 30}
            tone={surface === "anchor" ? "teal" : surface === "subtle" ? "accent" : "success"}
            variant="complete"
            className="mt-0.5"
          />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className={cn("font-bold tracking-tight", compact ? "text-xs" : "text-sm")}>
                {title}
              </p>
              {badge && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-bold siklo-tabular",
                    badgeStyles,
                  )}
                >
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p className={cn("text-xs leading-relaxed", descriptionStyles)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {children && <div className="relative shrink-0">{children}</div>}
      </div>
    </motion.div>
  );
}
