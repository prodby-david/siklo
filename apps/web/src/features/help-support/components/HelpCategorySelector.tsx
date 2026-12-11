"use client";

import {
  HelpCircle,
  ShieldCheck,
  CreditCard,
  UserCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import type { HelpCategorySelectorProps } from "../types/help.types";

const ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  CreditCard,
  UserCheck,
  Zap,
  HelpCircle,
};

export default function HelpCategorySelector({
  categories,
  activeCategoryId,
  onSelectCategory,
}: HelpCategorySelectorProps) {
  return (
    <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-4">
      {categories.map((category) => {
        const IconComponent = ICON_MAP[category.icon] || HelpCircle;
        const isActive = category.id === activeCategoryId;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-sm border p-5 text-center transition-[colors,transform] duration-150 active:scale-[0.99] ${
              isActive
                ? "border-transparent bg-card text-foreground"
                : "border-neutral-border bg-card text-neutral-subtext hover:border-neutral-border-strong hover:text-foreground"
            }`}
          >
            {isActive && (
              <MotionTabIndicator
                layoutId="help-category-active"
                className="pointer-events-none absolute inset-0 rounded-sm border border-brand-accent bg-brand-accent-soft/60"
              />
            )}
            <IconComponent
              className={`relative z-10 h-5 w-5 ${
                isActive ? "text-brand-accent" : "text-neutral-subtext"
              }`}
            />
            <span className="relative z-10 text-xs font-semibold sm:text-sm">
              {category.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
