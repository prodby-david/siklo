"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { isProtectedRoutePath } from "@/shared/utils/isProtectedRoutePath";
import { SIKLO_EASE } from "./sikloMotion";

interface RouteTransitionProps {
  scope: "root" | "workspace";
  children: ReactNode;
  className?: string;
}

export default function RouteTransition({
  scope,
  children,
  className,
}: RouteTransitionProps) {
  const pathname = usePathname() || "/";
  const prefersReducedMotion = useReducedMotion();

  const transitionKey =
    scope === "root" && isProtectedRoutePath(pathname)
      ? "__protected__"
      : pathname;

  const yOffset = prefersReducedMotion ? 0 : scope === "workspace" ? 6 : 10;
  const duration = prefersReducedMotion
    ? 0.12
    : scope === "workspace"
      ? 0.2
      : 0.26;

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={transitionKey}
        initial={{ opacity: 0, y: yOffset }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, ease: SIKLO_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
