"use client";

import { motion } from "framer-motion";
import { SIKLO_SPRING } from "@/shared/motion";
import type { NotificationPreferenceRowProps } from "../types/settings.types";

export default function NotificationPreferenceRow({
  title,
  description,
  icon: PreferenceIcon,
  isEnabled,
  onToggle,
}: NotificationPreferenceRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 sm:p-5 transition-colors duration-150 hover:bg-surface-sunken/40">
      <div className="space-y-0.5 min-w-0">
        <span className="flex items-center gap-2 text-sm font-bold text-foreground">
          <PreferenceIcon className="h-4 w-4 text-brand-accent shrink-0" />
          <span>{title}</span>
        </span>
        <span className="block text-xs leading-relaxed text-neutral-subtext">
          {description}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={isEnabled}
        onClick={onToggle}
        className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-sm p-1 transition-[background-color,transform] duration-150 active:scale-[0.96] ${
          isEnabled ? "bg-brand-accent" : "bg-neutral-border-strong"
        }`}
      >
        <motion.span
          animate={{ x: isEnabled ? 20 : 0 }}
          transition={SIKLO_SPRING.snappy}
          className="h-4 w-4 rounded-sm bg-card shadow-xs"
        />
      </button>
    </div>
  );
}
