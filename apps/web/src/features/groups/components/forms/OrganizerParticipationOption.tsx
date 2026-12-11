"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { SIKLO_SPRING } from "@/shared/motion";
import type { OrganizerParticipationOptionProps } from "../../types/create-group-field.types";

export default function OrganizerParticipationOption({
  title,
  description,
  isSelected,
  isPending,
  onSelect,
}: OrganizerParticipationOptionProps) {
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={onSelect}
      className={`flex cursor-pointer items-start justify-between gap-3 rounded-sm border p-3.5 text-left transition-[colors,transform] duration-150 active:scale-[0.985] ${
        isSelected
          ? "border-brand-accent bg-brand-accent-soft/75 text-foreground"
          : "border-neutral-border bg-card text-neutral-subtext hover:border-neutral-border-strong"
      }`}
    >
      <span className="space-y-0.5">
        <span className="block text-xs font-bold text-foreground">{title}</span>
        <span className="block text-[10px] text-neutral-subtext">
          {description}
        </span>
      </span>
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border-2 transition-colors ${
          isSelected
            ? "border-brand-accent bg-brand-accent text-brand-accent-foreground"
            : "border-neutral-border bg-background"
        }`}
      >
        {isSelected && (
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SIKLO_SPRING.snappy}
            className="inline-flex"
          >
            <Check className="h-3 w-3 stroke-[3]" />
          </motion.span>
        )}
      </span>
    </button>
  );
}
