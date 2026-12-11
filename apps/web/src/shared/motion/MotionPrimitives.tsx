"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  SIKLO_EASE,
  SIKLO_EASE_EXIT,
  SIKLO_SPRING,
  SIKLO_TRANSITION,
  SIKLO_VIEWPORT,
  sikloCollapseVariants,
  sikloStaggerContainerVariants,
  sikloStaggerItemVariants,
} from "./sikloMotion";

interface SettleInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function SettleIn({
  children,
  className,
  delay = 0,
  y = 8,
}: SettleInProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 1, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.36,
        delay,
        ease: SIKLO_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealSection({
  children,
  className,
  delay = 0,
  y = 12,
}: RevealSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{
        duration: prefersReducedMotion ? 0.16 : 0.42,
        delay: prefersReducedMotion ? 0 : delay,
        ease: SIKLO_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MotionTabIndicatorProps {
  layoutId: string;
  className?: string;
}

export function MotionTabIndicator({
  layoutId,
  className,
}: MotionTabIndicatorProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      layoutId={layoutId}
      aria-hidden="true"
      transition={
        prefersReducedMotion ? SIKLO_TRANSITION.instant : SIKLO_SPRING.tabs
      }
      className={className}
    />
  );
}

interface MotionPanelSwapProps {
  panelKey: string | number;
  children: ReactNode;
  className?: string;
}

export function MotionPanelSwap({
  panelKey,
  children,
  className,
}: MotionPanelSwapProps) {
  const prefersReducedMotion = useReducedMotion();
  const offset = prefersReducedMotion ? 0 : 6;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={panelKey}
        initial={{ opacity: 0, y: offset }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -4 }}
        transition={{
          duration: prefersReducedMotion ? 0.12 : 0.2,
          ease: SIKLO_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

interface MotionCollapseProps {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
}

export function MotionCollapse({
  isOpen,
  children,
  className,
}: MotionCollapseProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="collapse-body"
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={
            prefersReducedMotion
              ? {
                  collapsed: {
                    opacity: 0,
                    height: 0,
                    transition: { duration: 0.12, ease: SIKLO_EASE_EXIT },
                  },
                  expanded: {
                    opacity: 1,
                    height: "auto",
                    transition: { duration: 0.14, ease: SIKLO_EASE },
                  },
                }
              : sikloCollapseVariants
          }
          className={className ? `overflow-hidden ${className}` : "overflow-hidden"}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
}

export function StaggerReveal({
  children,
  className,
  immediate = false,
}: StaggerRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={sikloStaggerContainerVariants}
      initial="hidden"
      animate={immediate ? "visible" : undefined}
      whileInView={immediate ? undefined : "visible"}
      viewport={immediate ? undefined : SIKLO_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerRevealItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerRevealItem({
  children,
  className,
}: StaggerRevealItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={sikloStaggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}
