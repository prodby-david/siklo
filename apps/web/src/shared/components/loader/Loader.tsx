"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SIKLO_EASE } from "@/shared/motion";
import SikloSpinner from "@/shared/components/loader/SikloSpinner";
import type { LoaderProps } from "@/shared/types/loader.types";

export default function Loader({
  text = "Processing request...",
  className = "",
}: LoaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-busy="true"
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: SIKLO_EASE }}
      className={`pointer-events-auto fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-background/80 backdrop-blur-[3px] select-none ${className}`}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: SIKLO_EASE }}
        className="siklo-surface-elevated relative flex min-w-[220px] max-w-xs flex-col items-center justify-center gap-3.5 overflow-hidden px-7 py-6 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-sm border border-neutral-border/70 bg-surface-sunken/70">
          <SikloSpinner size="lg" tone="accent" />
        </div>

        {text && (
          <p className="text-xs font-semibold tracking-[-0.005em] text-foreground">
            {text}
          </p>
        )}

        <div
          aria-hidden="true"
          className="h-1 w-full overflow-hidden rounded-sm bg-surface-sunken"
        >
          <div className="siklo-progress-sweep h-full w-2/5 rounded-sm bg-brand-accent" />
        </div>
      </motion.div>
    </motion.div>
  );
}
