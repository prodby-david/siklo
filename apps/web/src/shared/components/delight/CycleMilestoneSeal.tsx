"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import { SIKLO_EASE } from "@/shared/motion";

export interface CycleMilestoneSealProps {
  size?: number;
  tone?: "teal" | "success" | "accent" | "gold";
  variant?: "complete" | "check";
  animate?: boolean;
  className?: string;
}

const TONE_CLASS_MAP: Record<NonNullable<CycleMilestoneSealProps["tone"]>, string> = {
  teal: "text-teal-400",
  success: "text-success",
  accent: "text-brand-accent",
  gold: "text-brand-gold",
};

export default function CycleMilestoneSeal({
  size = 24,
  tone = "teal",
  variant = "complete",
  animate = true,
  className,
}: CycleMilestoneSealProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animate && !prefersReducedMotion;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", TONE_CLASS_MAP[tone], className)}
    >
      <circle
        cx="16"
        cy="16"
        r="13.25"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.25"
        strokeDasharray="2.5 3.5"
      />

      <motion.circle
        cx="16"
        cy="16"
        r="10.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        transform="rotate(-90 16 16)"
        initial={shouldAnimate ? { pathLength: 0.15, opacity: 0.5 } : false}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.42, ease: SIKLO_EASE }}
      />

      <motion.path
        d="M11.3 16.3L14.5 19.4L20.9 12.9"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldAnimate ? { pathLength: 0, opacity: 0.4 } : false}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.28, delay: shouldAnimate ? 0.14 : 0, ease: SIKLO_EASE }}
      />

      {variant === "complete" && (
        <motion.g
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          initial={shouldAnimate ? { opacity: 0, scale: 0.88 } : false}
          animate={{ opacity: 0.72, scale: 1 }}
          transition={{ duration: 0.24, delay: shouldAnimate ? 0.24 : 0, ease: SIKLO_EASE }}
          style={{ transformOrigin: "16px 16px" }}
        >
          <line x1="16" y1="1.25" x2="16" y2="3" />
          <line x1="16" y1="29" x2="16" y2="30.75" />
          <line x1="1.25" y1="16" x2="3" y2="16" />
          <line x1="29" y1="16" x2="30.75" y2="16" />
        </motion.g>
      )}
    </svg>
  );
}
