"use client";

import { HelpCircle, Send, Headphones } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import { SupportSection } from "../types/support.types";

interface SupportSectionPillsProps {
  activeSection: SupportSection;
  onSelectSection: (section: SupportSection) => void;
}

export default function SupportSectionPills({
  activeSection,
  onSelectSection,
}: SupportSectionPillsProps) {
  const sections: { id: SupportSection; label: string; icon: typeof HelpCircle }[] = [
    { id: "concerns", label: "Common Concerns", icon: HelpCircle },
    { id: "inquiry", label: "Submit a Concern", icon: Send },
    { id: "channels", label: "Customer Care Channels", icon: Headphones },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-surface-sunken rounded-sm border border-neutral-border/80 flex-wrap">
      {sections.map(({ id, label, icon: Icon }) => {
        const isActive = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectSection(id)}
            className={`relative flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer select-none ${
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
            <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
