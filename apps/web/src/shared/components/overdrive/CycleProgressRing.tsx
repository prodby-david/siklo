"use client";

import { useId, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import type { CycleProgressRingProps, CycleProgressRingTone } from "./overdrive.types";

const RING_SPRING = {
  type: "spring" as const,
  stiffness: 150,
  damping: 24,
  mass: 0.85,
};

const TONE_STYLES: Record<
  CycleProgressRingTone,
  {
    track: string;
    start: string;
    end: string;
    tip: string;
    tick: string;
  }
> = {
  accent: {
    track: "color-mix(in srgb, var(--neutral-border-strong) 45%, transparent)",
    start: "var(--brand-accent)",
    end: "#14b8a6",
    tip: "var(--brand-accent)",
    tick: "color-mix(in srgb, var(--foreground) 18%, transparent)",
  },
  anchor: {
    track: "rgba(248, 250, 252, 0.14)",
    start: "#14b8a6",
    end: "#5eead4",
    tip: "#99f6e4",
    tick: "rgba(248, 250, 252, 0.22)",
  },
  gold: {
    track: "color-mix(in srgb, var(--brand-gold) 22%, transparent)",
    start: "#d97706",
    end: "#fbbf24",
    tip: "#fde68a",
    tick: "color-mix(in srgb, var(--brand-gold) 32%, transparent)",
  },
};

export function CycleProgressRing({
  progress,
  size = 112,
  strokeWidth = 7,
  segments = 0,
  tone = "accent",
  label = "Cycle progress",
  showTip = false,
  animateOnMount = false,
  className,
  children,
}: CycleProgressRingProps) {
  const gradientId = useId();
  const prefersReducedMotion = useReducedMotion();

  const clamped = Number.isFinite(progress)
    ? Math.max(0, Math.min(100, progress))
    : 0;

  const center = size / 2;
  const radius = Math.max(4, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);
  const targetAngle = (clamped / 100) * 360;
  const palette = TONE_STYLES[tone];

  const tickMarks = useMemo(() => {
    if (segments < 2 || segments > 24) return [];
    const outerR = radius + strokeWidth * 0.28;
    const innerR = radius - strokeWidth * 0.28;
    return Array.from({ length: segments }, (_, index) => {
      const radians = ((index / segments) * 360 - 90) * (Math.PI / 180);
      return {
        index,
        x1: center + Math.cos(radians) * innerR,
        y1: center + Math.sin(radians) * innerR,
        x2: center + Math.cos(radians) * outerR,
        y2: center + Math.sin(radians) * outerR,
      };
    });
  }, [center, radius, segments, strokeWidth]);

  const shouldShowTip = Boolean(showTip && false && clamped > 2 && clamped < 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.start} />
            <stop offset="100%" stopColor={palette.end} />
          </linearGradient>
        </defs>

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={palette.track}
          strokeWidth={strokeWidth}
        />

        {tickMarks.map((tick) => (
          <line
            key={tick.index}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={palette.tick}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
        ))}

        {prefersReducedMotion ? (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={targetOffset}
            transform={`rotate(-90 ${center} ${center})`}
          />
        ) : (
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={animateOnMount ? { strokeDashoffset: circumference } : false}
            animate={{ strokeDashoffset: targetOffset }}
            transition={RING_SPRING}
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}

        {shouldShowTip &&
          (prefersReducedMotion ? (
            <g transform={`rotate(${targetAngle} ${center} ${center})`}>
              <circle
                cx={center}
                cy={center - radius}
                r={Math.max(2, strokeWidth * 0.36)}
                fill={palette.tip}
              />
            </g>
          ) : (
            <motion.g
              initial={animateOnMount ? { rotate: 0 } : false}
              animate={{ rotate: targetAngle }}
              transition={RING_SPRING}
              style={{ originX: 0.5, originY: 0.5 }}
            >
              <rect x={0} y={0} width={size} height={size} fill="none" />
              <circle
                cx={center}
                cy={center - radius}
                r={Math.max(2, strokeWidth * 0.36)}
                fill={palette.tip}
              />
            </motion.g>
          ))}
      </svg>

      {children && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
