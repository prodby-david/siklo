"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

export interface EmptyCycleMotifProps {
  variant: "circle" | "invites" | "ledger" | "caught-up";
  size?: "sm" | "md";
  className?: string;
}

const MOTIF_EASE = [0.16, 1, 0.3, 1] as const;

export default function EmptyCycleMotif({
  variant,
  size = "md",
  className,
}: EmptyCycleMotifProps) {
  const prefersReducedMotion = useReducedMotion();
  const px = size === "sm" ? 48 : 64;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 text-brand-accent", className)}
    >
      {variant === "circle" && (
        <>
          <circle
            cx="32"
            cy="32"
            r="23"
            stroke="var(--neutral-border-strong)"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <motion.circle
            cx="32"
            cy="32"
            r="15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="68 28"
            transform="rotate(-90 32 32)"
            initial={prefersReducedMotion ? false : { pathLength: 0.3, opacity: 0.6 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: MOTIF_EASE }}
          />
          <rect x="29.5" y="6.5" width="5" height="5" rx="1" fill="currentColor" />
          <rect
            x="52.5"
            y="29.5"
            width="5"
            height="5"
            rx="1"
            fill="var(--card)"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.5"
          />
          <rect
            x="29.5"
            y="52.5"
            width="5"
            height="5"
            rx="1"
            fill="var(--card)"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.5"
          />
          <rect
            x="6.5"
            y="29.5"
            width="5"
            height="5"
            rx="1"
            fill="var(--card)"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.5"
          />
          <rect
            x="28.5"
            y="28.5"
            width="7"
            height="7"
            rx="1.5"
            fill="var(--brand-accent-soft)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </>
      )}

      {variant === "invites" && (
        <>
          <circle
            cx="24"
            cy="32"
            r="16"
            stroke="var(--neutral-border-strong)"
            strokeOpacity="0.7"
            strokeWidth="1.6"
          />
          <motion.circle
            cx="40"
            cy="32"
            r="16"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            transform="rotate(-90 40 32)"
            initial={prefersReducedMotion ? false : { pathLength: 0.25, opacity: 0.6 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: MOTIF_EASE }}
          />
          <rect
            x="28.5"
            y="28.5"
            width="7"
            height="7"
            rx="1.5"
            fill="var(--brand-accent-soft)"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <line
            x1="32"
            y1="9"
            x2="32"
            y2="12.5"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="32"
            y1="51.5"
            x2="32"
            y2="55"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      {variant === "ledger" && (
        <>
          <circle
            cx="32"
            cy="32"
            r="24"
            stroke="var(--neutral-border-strong)"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />
          <rect
            x="18"
            y="21"
            width="28"
            height="22"
            rx="5"
            fill="var(--surface-sunken)"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.5"
          />
          <motion.line
            x1="24"
            y1="28"
            x2="40"
            y2="28"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0.2 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, ease: MOTIF_EASE }}
          />
          <line
            x1="24"
            y1="33.5"
            x2="35"
            y2="33.5"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <line
            x1="24"
            y1="38.5"
            x2="31"
            y2="38.5"
            stroke="var(--neutral-border-strong)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <rect
            x="39"
            y="17"
            width="8"
            height="8"
            rx="1.5"
            fill="var(--brand-accent-soft)"
            stroke="currentColor"
            strokeWidth="1.75"
          />
        </>
      )}

      {variant === "caught-up" && (
        <>
          <circle
            cx="32"
            cy="32"
            r="23"
            stroke="var(--neutral-border-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="3 4.5"
          />
          <motion.circle
            cx="32"
            cy="32"
            r="16.5"
            fill="var(--brand-accent-soft)"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            transform="rotate(-90 32 32)"
            initial={prefersReducedMotion ? false : { pathLength: 0.25 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.42, ease: MOTIF_EASE }}
          />
          <motion.path
            d="M24.5 32.5L29.6 37.5L40 27"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.28, delay: 0.12, ease: MOTIF_EASE }}
          />
        </>
      )}
    </svg>
  );
}
