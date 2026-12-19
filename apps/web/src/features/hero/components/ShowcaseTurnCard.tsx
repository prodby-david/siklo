"use client";

import { CheckCircle2, Clock, Award, ChevronRight } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import { ShowcaseTurnCardProps } from "../types/hero.types";

export default function ShowcaseTurnCard({
  member,
  isSelected,
  onSelect,
}: ShowcaseTurnCardProps) {
  const isPaid = member.status === "paid";
  const isCurrent = member.status === "current";

  return (
    <button
      type="button"
      onClick={() => onSelect(member.payoutTurn)}
      className={`relative flex w-full cursor-pointer flex-col justify-between gap-2.5 px-6 py-4 text-left transition-colors duration-150 sm:flex-row sm:items-center sm:gap-4 sm:px-8 ${
        isSelected ? "bg-card" : "bg-card hover:bg-surface-sunken/50"
      }`}
    >
      {isSelected && (
        <MotionTabIndicator
          layoutId="hero-showcase-turn-active"
          className="pointer-events-none absolute inset-0 bg-brand-accent-soft/55"
        />
      )}
      <div className="relative z-10 flex items-center gap-3.5">
        <div
          className={`siklo-tabular flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-xs font-bold ${
            isCurrent
              ? "bg-brand-accent text-brand-accent-foreground"
              : isPaid
                ? "bg-surface-sunken text-success"
                : "bg-surface-sunken text-neutral-subtext"
          }`}
        >
          #{member.payoutTurn}
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground">{member.name}</h4>
          <span className="siklo-tabular text-xs font-normal text-neutral-subtext">
            ₱{member.contributionAmount.toLocaleString()} contribution
          </span>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 sm:justify-end">
        <div className="flex items-center gap-1.5">
          {isPaid && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Payout Confirmed
            </span>
          )}
          {isCurrent && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2.5 py-0.5 text-xs font-semibold text-brand-accent">
              <Award className="h-3.5 w-3.5" /> Active Turn
            </span>
          )}
          {!isPaid && !isCurrent && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-subtext">
              <Clock className="h-3.5 w-3.5" /> Upcoming
            </span>
          )}
        </div>

        <ChevronRight
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            isSelected
              ? "translate-x-0.5 text-brand-accent"
              : "text-neutral-subtext/70"
          }`}
        />
      </div>
    </button>
  );
}
