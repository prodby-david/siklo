"use client";

import { Shuffle, ListOrdered, Touchpad } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import { PayoutSequenceSelectorProps } from "../../types/create-group-field.types";

const SEQUENCE_OPTIONS = [
  {
    value: "RANDOM",
    label: "Random",
    description: "Positions are randomly shuffled when cycle starts.",
    icon: Shuffle,
  },
  {
    value: "MANUAL",
    label: "First Come",
    description: "First-come, first-served based on order of joining.",
    icon: ListOrdered,
  },
  {
    value: "FREECHOOSING",
    label: "Free Choice",
    description: "Members choose their vacant turn slot when joining.",
    icon: Touchpad,
  },
] as const;

export default function PayoutSequenceSelector({
  selectedSequence,
  isPending,
  onSelectSequence,
}: PayoutSequenceSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-foreground">
        Payout Sequence Method
      </label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {SEQUENCE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedSequence === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={isPending}
              onClick={() => onSelectSequence(option.value)}
              className={`relative flex cursor-pointer flex-col justify-between gap-2 rounded-sm border p-3.5 text-left transition-[colors,transform] duration-150 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-transparent bg-card"
                  : "border-neutral-border bg-card hover:border-neutral-border-strong"
              }`}
            >
              {isSelected && (
                <MotionTabIndicator
                  layoutId="payout-sequence-selected"
                  className="pointer-events-none absolute inset-0 rounded-sm border border-brand-accent bg-brand-accent-soft/75"
                />
              )}
              <div className="relative z-10 flex items-center gap-2">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                    isSelected ? "text-brand-accent" : "text-neutral-subtext"
                  }`}
                />
                <span className="text-xs font-bold text-foreground">
                  {option.label}
                </span>
              </div>
              <span className="relative z-10 block text-[11px] leading-snug text-neutral-subtext">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
