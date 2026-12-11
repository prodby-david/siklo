"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { SIKLO_TRANSITION } from "./sikloMotion";

interface MotionProviderProps {
  children: ReactNode;
}

export default function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user" transition={SIKLO_TRANSITION.base}>
      {children}
    </MotionConfig>
  );
}
