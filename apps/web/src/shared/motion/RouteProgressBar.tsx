"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouteProgress } from "@/shared/hooks/useRouteProgress";
import { SIKLO_EASE } from "./sikloMotion";

export default function RouteProgressBar() {
  const { isVisible, progress } = useRouteProgress();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        scaleX: isVisible ? progress : 0,
        opacity: isVisible ? 1 : 0,
      }}
      transition={{
        scaleX: { duration: 0.22, ease: SIKLO_EASE },
        opacity: { duration: 0.16, ease: SIKLO_EASE },
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-brand-accent"
    />
  );
}
