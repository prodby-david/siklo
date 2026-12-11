"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

interface ScrollProgressBarProps {
  visible?: boolean;
}

export default function ScrollProgressBar({
  visible = true,
}: ScrollProgressBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.18 }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand-accent"
    />
  );
}
