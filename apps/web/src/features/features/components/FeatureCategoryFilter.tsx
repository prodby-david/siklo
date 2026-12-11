"use client";

import type { ReactNode } from "react";
import { FeatureCategory } from "../types/features.types";
import { Layers, RotateCcw, ShieldCheck, Users, Settings } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";

interface FeatureCategoryFilterProps {
  activeCategory: FeatureCategory;
  onSelectCategory: (category: FeatureCategory) => void;
}

const categories: { id: FeatureCategory; label: string; icon: ReactNode }[] = [
  { id: "all", label: "All Features", icon: <Layers className="h-4 w-4" /> },
  {
    id: "rotation",
    label: "Rotation & Payouts",
    icon: <RotateCcw className="h-4 w-4" />,
  },
  {
    id: "transparency",
    label: "Ledger & Security",
    icon: <ShieldCheck className="h-4 w-4" />,
  },
  {
    id: "collaboration",
    label: "Group & Activity Logs",
    icon: <Users className="h-4 w-4" />,
  },
  {
    id: "customization",
    label: "Personalization",
    icon: <Settings className="h-4 w-4" />,
  },
];

export default function FeatureCategoryFilter({
  activeCategory,
  onSelectCategory,
}: FeatureCategoryFilterProps) {
  return (
    <div className="mb-12 flex w-full flex-wrap items-center justify-center gap-2.5">
      {categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
              isActive
                ? "text-surface-inverse-foreground dark:text-brand-accent-foreground"
                : "border border-neutral-border bg-card text-neutral-subtext hover:border-neutral-border-strong hover:text-foreground"
            }`}
          >
            {isActive && (
              <MotionTabIndicator
                layoutId="feature-category-pill"
                className="pointer-events-none absolute inset-0 rounded-sm bg-surface-inverse dark:bg-brand-accent"
              />
            )}
            <span className="relative z-10">{cat.icon}</span>
            <span className="relative z-10">{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
