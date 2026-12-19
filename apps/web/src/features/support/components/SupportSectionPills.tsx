"use client";

import { Headphones, HelpCircle } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import type { SupportSection } from "../types/support.types";

interface SupportSectionPillsProps {
  activeSection: SupportSection;
  onSelectSection: (section: SupportSection) => void;
}

export default function SupportSectionPills({
  activeSection,
  onSelectSection,
}: SupportSectionPillsProps) {
  const sections: {
    id: SupportSection;
    label: string;
    icon: typeof HelpCircle;
  }[] = [
    { id: "concerns", label: "Common Concerns", icon: HelpCircle },
    { id: "channels", label: "Contact Support", icon: Headphones },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-sm border border-neutral-border/80 bg-surface-sunken p-1">
      {sections.map(({ id, label, icon: Icon }) => {
        const isActive = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectSection(id)}
            className={`relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
              isActive
                ? "text-foreground"
                : "text-neutral-subtext hover:text-foreground"
            }`}
          >
            {isActive && (
              <MotionTabIndicator
                layoutId="support-section-pill"
                className="pointer-events-none absolute inset-0 rounded-sm bg-card"
              />
            )}
            <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
