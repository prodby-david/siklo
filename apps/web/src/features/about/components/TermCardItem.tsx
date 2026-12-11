"use client";

import type { ElementType } from "react";
import {
  RotateCcw,
  Clock,
  PhilippinePeso,
  CalendarDays,
  UserCheck,
  Crown,
  HelpCircle,
} from "lucide-react";
import { PaluwaganTermItem } from "../types/about.types";

const ICON_MAP: Record<string, ElementType> = {
  RotateCcw,
  Clock,
  PhilippinePeso,
  CalendarDays,
  UserCheck,
  Crown,
};

export default function TermCardItem({ item }: { item: PaluwaganTermItem }) {
  const IconComponent = ICON_MAP[item.iconName] || HelpCircle;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-5 rounded-sm border border-neutral-border bg-card p-6 transition-colors duration-150 hover:border-neutral-border-strong sm:p-7">
      <div className="flex flex-col gap-3.5">
        <IconComponent className="h-5 w-5 text-brand-accent" />

        <div className="flex flex-col gap-0.5">
          <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-foreground sm:text-xl">
            {item.term}
          </h3>
          <span className="text-xs font-semibold text-brand-accent">
            {item.simpleTitle}
          </span>
        </div>

        <p className="text-pretty text-sm font-normal leading-[1.65] text-neutral-subtext">
          {item.description}
        </p>
      </div>

      <div className="rounded-sm bg-surface-sunken/60 px-4 py-3">
        <span className="block text-xs font-normal leading-relaxed text-foreground sm:text-sm">
          <strong className="font-semibold text-brand-accent">
            Example:
          </strong>{" "}
          {item.example}
        </span>
      </div>
    </div>
  );
}
