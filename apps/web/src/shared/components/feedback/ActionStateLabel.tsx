"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { SIKLO_EASE, SIKLO_EASE_EXIT } from "@/shared/motion";
import SikloSpinner from "@/shared/components/loader/SikloSpinner";
import type { ActionStateLabelProps } from "@/shared/types/feedback.types";

export default function ActionStateLabel({
  state,
  idleLabel,
  loadingLabel = "Processing...",
  successLabel = "Saved",
  idleIcon,
  className = "",
}: ActionStateLabelProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={state}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -5, transition: { duration: 0.12, ease: SIKLO_EASE_EXIT } }
        }
        transition={{ duration: 0.16, ease: SIKLO_EASE }}
        className={`inline-flex items-center justify-center gap-2 ${className}`}
      >
        {state === "loading" ? (
          <>
            <SikloSpinner size="xs" tone="current" />
            <span>{loadingLabel}</span>
          </>
        ) : state === "success" ? (
          <>
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>{successLabel}</span>
          </>
        ) : (
          <>
            {idleIcon}
            <span>{idleLabel}</span>
          </>
        )}
      </motion.span>
    </AnimatePresence>
  );
}
