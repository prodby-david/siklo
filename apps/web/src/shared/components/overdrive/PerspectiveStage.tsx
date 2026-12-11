"use client";

import { useCallback, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import type { PerspectiveStageProps } from "./overdrive.types";

const TILT_SPRING = {
  stiffness: 220,
  damping: 26,
  mass: 0.65,
};

export function PerspectiveStage({
  maxTilt = 2.4,
  disabled = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: PerspectiveStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const isInteractive = !disabled && !prefersReducedMotion;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (!isInteractive || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rawRotateX.set(-py * maxTilt * 2);
      rawRotateY.set(px * maxTilt * 2);
    },
    [isInteractive, maxTilt, onPointerMove, rawRotateX, rawRotateY]
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      rawRotateX.set(0);
      rawRotateY.set(0);
    },
    [onPointerLeave, rawRotateX, rawRotateY]
  );

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: "1200px" }}
      className={cn("relative", className)}
      {...props}
    >
      {isInteractive ? (
        <motion.div
          style={{ rotateX, rotateY }}
          className="h-full w-full will-change-transform"
        >
          {children}
        </motion.div>
      ) : (
        <div className="h-full w-full">{children}</div>
      )}
    </div>
  );
}
