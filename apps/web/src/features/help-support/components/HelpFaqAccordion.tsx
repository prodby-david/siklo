"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { MotionCollapse } from "@/shared/motion";
import { EmptyCycleMotif } from "@/shared/components/delight";
import type { HelpFaqAccordionProps } from "../types/help.types";

export default function HelpFaqAccordion({ items }: HelpFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleIndex = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-neutral-border-strong bg-card px-6 py-12 text-center">
        <EmptyCycleMotif variant="ledger" size="sm" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">
            No matching questions found
          </p>
          <p className="max-w-xs text-pretty text-xs leading-relaxed text-neutral-subtext">
            Try a different keyword or switch back to All Categories to browse
            every help topic.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 divide-y divide-neutral-border overflow-hidden rounded-sm border border-neutral-border bg-card">
      {items.map((item, index) => {
        const isOpen = openIndex === index;

        return (
          <div key={index} className="transition-colors">
            <button
              type="button"
              onClick={() => toggleIndex(index)}
              aria-expanded={isOpen}
              className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left text-[15px] font-semibold leading-snug tracking-[-0.01em] transition-colors sm:px-6 sm:text-base ${
                isOpen
                  ? "bg-surface-sunken/50 text-foreground"
                  : "text-foreground hover:bg-surface-sunken/35"
              }`}
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen ? "rotate-180 text-brand-accent" : "text-neutral-subtext"
                }`}
              />
            </button>

            <MotionCollapse isOpen={isOpen}>
              <div className="border-t border-neutral-border/70">
                <div className="siklo-prose px-5 py-5 text-sm leading-[1.75] text-neutral-subtext sm:px-6 sm:text-[15px]">
                  {item.answer}
                </div>
              </div>
            </MotionCollapse>
          </div>
        );
      })}
    </div>
  );
}
