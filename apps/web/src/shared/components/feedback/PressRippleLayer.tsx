"use client";

import type {
  PressRippleLayerProps,
  PressRippleTone,
} from "@/shared/types/feedback.types";

const TONE_BG: Record<PressRippleTone, string> = {
  light: "bg-white/40",
  accent: "bg-brand-accent/25",
  dark: "bg-foreground/15",
};

export default function PressRippleLayer({
  ripples,
  onRippleEnd,
  tone = "light",
}: PressRippleLayerProps) {
  if (ripples.length === 0) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          onAnimationEnd={() => onRippleEnd(ripple.id)}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          className={`siklo-ripple absolute rounded-full ${TONE_BG[tone]}`}
        />
      ))}
    </span>
  );
}
