import { cn } from "@/shared/lib/utils";
import type {
  SikloSpinnerProps,
  SikloSpinnerSize,
  SikloSpinnerTone,
} from "@/shared/types/loader.types";

const SIZE_CLASSES: Record<SikloSpinnerSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-10 w-10",
};

const TONE_CLASSES: Record<
  SikloSpinnerTone,
  { track: string; outer: string }
> = {
  accent: {
    track: "stroke-neutral-border-strong/45",
    outer: "stroke-brand-accent",
  },
  current: {
    track: "stroke-current opacity-20",
    outer: "stroke-current",
  },
  inverse: {
    track: "stroke-white/15",
    outer: "stroke-teal-400",
  },
};

export default function SikloSpinner({
  size = "sm",
  tone = "accent",
  className,
  label,
}: SikloSpinnerProps) {
  const palette = TONE_CLASSES[tone];
  const isLarge = size === "lg";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0", SIZE_CLASSES[size], className)}
    >
      <circle
        cx="16"
        cy="16"
        r="12.5"
        strokeWidth={isLarge ? "2.4" : "2.8"}
        className={palette.track}
      />
      <circle
        cx="16"
        cy="16"
        r="12.5"
        strokeWidth={isLarge ? "2.6" : "3"}
        strokeLinecap="square"
        strokeDasharray="24 56"
        className={cn("siklo-spin-arc", palette.outer)}
      />
    </svg>
  );
}
