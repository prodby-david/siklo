"use client";

import { Search, Layers, HelpCircle } from "lucide-react";
import { MotionPanelSwap, MotionTabIndicator } from "@/shared/motion";
import { useSupportAssistance } from "../hooks/useSupportAssistance";
import { CONCERN_CATEGORIES } from "../constants/support.constants";
import SupportHeader from "../components/SupportHeader";
import SupportSectionPills from "../components/SupportSectionPills";
import SupportConcernCard from "../components/SupportConcernCard";
import SupportInquiryForm from "../components/SupportInquiryForm";
import SupportChannelsCard from "../components/SupportChannelsCard";

export default function DashboardSupportAssistance() {
  const {
    activeSection,
    setActiveSection,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    expandedConcernId,
    toggleExpand,
    filteredConcerns,
    formState,
    handleFormFieldChange,
    handleSubmitInquiry,
    isSubmitting,
  } = useSupportAssistance();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <SupportHeader />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <SupportSectionPills
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        {activeSection === "concerns" && (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-subtext" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help topics..."
              className="w-full h-10 pl-9 pr-3 text-xs rounded-sm bg-card border border-neutral-border text-foreground placeholder:text-neutral-subtext focus:border-brand-accent focus:outline-none transition-colors"
            />
          </div>
        )}
      </div>

      <MotionPanelSwap panelKey={activeSection}>
        {activeSection === "concerns" && (
          <div className="space-y-6">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {CONCERN_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative inline-flex items-center gap-1 px-3 py-1.5 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "text-brand-accent"
                        : "text-neutral-subtext hover:text-foreground hover:bg-surface-sunken"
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

            {filteredConcerns.length === 0 ? (
              <div className="rounded-sm border border-dashed border-neutral-border bg-card p-10 text-center space-y-3">
                <div className="w-10 h-10 rounded-sm bg-surface-sunken border border-neutral-border text-neutral-subtext mx-auto flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-foreground">
                    No matching concerns found
                  </h3>
                  <p className="text-xs text-neutral-subtext max-w-sm mx-auto leading-relaxed">
                    Try searching with different keywords or submit a direct concern to our care team.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold bg-surface-sunken border border-neutral-border text-foreground hover:border-brand-accent transition-colors cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredConcerns.map((item) => (
                  <SupportConcernCard
                    key={item.id}
                    item={item}
                    isExpanded={expandedConcernId === item.id}
                    onToggle={() => toggleExpand(item.id)}
                  />
                ))}
              </div>
            )}

            <div className="siklo-surface-anchor rounded-sm border border-surface-inverse-border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <h4 className="text-base sm:text-lg siklo-display text-surface-inverse-foreground">
                  Did not find the answer to your specific issue?
                </h4>
                <p className="text-[13px] sm:text-sm text-surface-inverse-muted leading-relaxed tracking-[0.005em] max-w-[58ch] text-pretty">
                  Send a message directly with your circle details and our customer care team will assist you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection("inquiry")}
                className="px-5 py-2.5 rounded-sm bg-brand-accent text-brand-accent-foreground text-xs font-bold shadow-accent hover:bg-brand-accent-hover transition-colors cursor-pointer shrink-0"
              >
                Submit Your Concern
              </button>
            </div>
          </div>
        )}

        {activeSection === "inquiry" && (
          <SupportInquiryForm
            formState={formState}
            onChangeField={handleFormFieldChange}
            onSubmit={handleSubmitInquiry}
            isSubmitting={isSubmitting}
          />
        )}

        {activeSection === "channels" && <SupportChannelsCard />}
      </MotionPanelSwap>
    </div>
  );
}
