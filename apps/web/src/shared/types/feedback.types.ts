import type { ReactNode } from "react";

export interface PressRippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export type PressRippleTone = "light" | "accent" | "dark";

export interface PressRippleLayerProps {
  ripples: PressRippleItem[];
  onRippleEnd: (id: number) => void;
  tone?: PressRippleTone;
}

export type ActionFeedbackState = "idle" | "loading" | "success";

export interface ActionStateLabelProps {
  state: ActionFeedbackState;
  idleLabel: ReactNode;
  loadingLabel?: ReactNode;
  successLabel?: ReactNode;
  idleIcon?: ReactNode;
  className?: string;
}

export interface FormFieldErrorProps {
  message?: string;
  className?: string;
}
