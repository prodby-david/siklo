import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type OpticalSurfaceTone = "anchor" | "surface" | "gold";

export interface OpticalSurfaceProps extends ComponentPropsWithoutRef<"div"> {
  tone?: OpticalSurfaceTone;
  spotlightSize?: number;
  borderHighlight?: boolean;
  disabled?: boolean;
}

export interface OdometerNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  prefixClassName?: string;
  suffixClassName?: string;
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  className?: string;
  animateOnMount?: boolean;
}

export type CycleProgressRingTone = "accent" | "anchor" | "gold";

export interface CycleProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  segments?: number;
  tone?: CycleProgressRingTone;
  label?: string;
  showTip?: boolean;
  animateOnMount?: boolean;
  className?: string;
  children?: ReactNode;
}

export interface PerspectiveStageProps extends ComponentPropsWithoutRef<"div"> {
  maxTilt?: number;
  disabled?: boolean;
}
