"use client";

import { Layers, Search } from "lucide-react";
import { MotionPanelSwap, MotionTabIndicator } from "@/shared/motion";
import { helpCategories } from "@/features/help-support/constants/help.constants";
import HelpFaqAccordion from "@/features/help-support/components/HelpFaqAccordion";
import HelpDirectContactCard from "@/features/help-support/components/HelpDirectContactCard";
import { useSupportAssistance } from "../hooks/useSupportAssistance";
import type { SupportFilterCategory } from "../types/support.types";
import SupportHeader from "../components/SupportHeader";
import SupportSectionPills from "../components/SupportSectionPills";
import SupportContactCard from "@/shared/components/support/SupportContactCard";

const CATEGORY_TABS: { id: SupportFilterCategory; label: string }[] = [
  { id: "all", label: "All Topics" },
  ...helpCategories.map((category) => ({
    id: category.id,
    label: category.name,
  })),
];

export default function DashboardSupportAssistance() {
  const {
    activeSection,
    setActiveSection,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    filteredConcerns,
    userEmail,
  } = useSupportAssistance();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <SupportHeader />

      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <SupportSectionPills
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        {activeSection === "concerns" && (
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-subtext" />
            <input
              type="text"
              aria-label="Search help topics"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help topics..."
              className="h-10 w-full rounded-sm border border-neutral-border bg-card pr-3 pl-9 text-xs text-foreground transition-colors placeholder:text-neutral-subtext focus:border-brand-accent focus:outline-none"
            />
          </div>
        )}
      </div>

      <MotionPanelSwap panelKey={activeSection}>
        {activeSection === "concerns" ? (
          <div className="space-y-6">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_TABS.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? "text-brand-accent"
                        : "text-neutral-subtext hover:bg-surface-sunken hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <MotionTabIndicator
                        layoutId="support-category-pill"
                        className="pointer-events-none absolute inset-0 rounded-sm bg-brand-accent-soft"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <HelpFaqAccordion
              items={filteredConcerns}
              emptyAction={
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-surface-sunken px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-brand-accent"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              }
            />

            <div className="siklo-surface-anchor flex flex-col items-start justify-between gap-4 rounded-sm border border-surface-inverse-border p-6 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1.5">
                <h4 className="siklo-display text-base text-surface-inverse-foreground sm:text-lg">
                  Did not find the answer to your specific issue?
                </h4>
                <p className="max-w-[58ch] text-pretty text-[13px] leading-relaxed tracking-[0.005em] text-surface-inverse-muted sm:text-sm">
                  Reach our customer care team directly via email with your
                  circle details and screenshots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection("channels")}
                className="shrink-0 cursor-pointer rounded-sm bg-brand-accent px-5 py-2.5 text-xs font-bold text-brand-accent-foreground shadow-accent transition-colors hover:bg-brand-accent-hover"
              >
                Contact Support
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <HelpDirectContactCard registeredEmail={userEmail} />
            <SupportContactCard variant="grid" />
          </div>
        )}
      </MotionPanelSwap>
    </div>
  );
}
