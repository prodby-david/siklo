"use client";

import { ChevronDown, Info } from "lucide-react";
import { MotionCollapse } from "@/shared/motion";
import { ConcernItem } from "../types/support.types";

interface SupportConcernCardProps {
  item: ConcernItem;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function SupportConcernCard({
  item,
  isExpanded,
  onToggle,
}: SupportConcernCardProps) {
  return (
    <div
      className={`rounded-sm border bg-card overflow-hidden transition-colors duration-150 ${
        isExpanded
          ? "border-brand-accent/45"
          : "border-neutral-border hover:border-neutral-border-strong"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer transition-colors"
      >
        <span className="text-sm sm:text-[15px] font-semibold tracking-[-0.01em] text-foreground leading-snug">
          {item.question}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-neutral-subtext shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isExpanded ? "rotate-180 text-brand-accent" : ""
          }`}
        />
      </button>

      <MotionCollapse isOpen={isExpanded}>
        <div className="px-4 pb-5 pt-4 sm:px-5 sm:pb-5 border-t border-neutral-border space-y-3.5 bg-surface-sunken/35">
          <p className="text-sm text-foreground/85 siklo-prose">
            {item.answer}
          </p>
          {item.actionHint && (
            <div className="flex items-start gap-2.5 p-3 rounded-sm bg-card border border-neutral-border text-[13px] text-foreground font-medium leading-relaxed">
              <Info className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
              <span>{item.actionHint}</span>
            </div>
          )}
        </div>
      </MotionCollapse>
    </div>
  );
}
