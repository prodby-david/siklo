"use client";

import { ShieldCheck, FileText } from "lucide-react";
import { MotionTabIndicator } from "@/shared/motion";
import type { PolicyTabSwitcherProps } from "../types/policy.types";

export default function PolicyTabSwitcher({
  activeTab,
  onTabChange,
}: PolicyTabSwitcherProps) {
  return (
    <div className="flex gap-1.5 rounded-sm border border-neutral-border bg-surface-sunken p-1">
      <button
        type="button"
        onClick={() => onTabChange("privacy")}
        className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
          activeTab === "privacy"
            ? "text-foreground"
            : "text-neutral-subtext hover:text-foreground"
        }`}
      >
        {activeTab === "privacy" && (
          <MotionTabIndicator
            layoutId="policy-tab-pill"
            className="pointer-events-none absolute inset-0 rounded-sm bg-card"
          />
        )}
        <ShieldCheck
          className={`relative z-10 h-4 w-4 ${
            activeTab === "privacy" ? "text-brand-accent" : "text-neutral-subtext"
          }`}
        />
        <span className="relative z-10">Privacy Policy</span>
      </button>
      <button
        type="button"
        onClick={() => onTabChange("terms")}
        className={`relative flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
          activeTab === "terms"
            ? "text-foreground"
            : "text-neutral-subtext hover:text-foreground"
        }`}
      >
        {activeTab === "terms" && (
          <MotionTabIndicator
            layoutId="policy-tab-pill"
            className="pointer-events-none absolute inset-0 rounded-sm bg-card"
          />
        )}
        <FileText
          className={`relative z-10 h-4 w-4 ${
            activeTab === "terms" ? "text-brand-accent" : "text-neutral-subtext"
          }`}
        />
        <span className="relative z-10">Terms of Service</span>
      </button>
    </div>
  );
}
