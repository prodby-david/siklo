"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SIKLO_EASE, SIKLO_EASE_EXIT } from "@/shared/motion";
import type { FormFieldErrorProps } from "@/shared/types/feedback.types";

export default function FormFieldError({
  message,
  className = "",
}: FormFieldErrorProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          key={message}
          role="alert"
          initial={prefersReducedMotion ? false : { opacity: 0, height: 0, y: -2 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  height: 0,
                  y: -2,
                  transition: { duration: 0.12, ease: SIKLO_EASE_EXIT },
                }
          }
          transition={{ duration: 0.18, ease: SIKLO_EASE }}
          className={`overflow-hidden text-danger text-xs font-medium mt-0.5 ${className}`}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
