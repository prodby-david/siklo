export type SikloSpinnerSize = "xs" | "sm" | "md" | "lg";

export type SikloSpinnerTone = "accent" | "current" | "inverse";

export interface SikloSpinnerProps {
  size?: SikloSpinnerSize;
  tone?: SikloSpinnerTone;
  className?: string;
  label?: string;
}

export interface LoaderProps {
  text?: string;
  className?: string;
}

export interface SkeletonProps {
  className?: string;
}
