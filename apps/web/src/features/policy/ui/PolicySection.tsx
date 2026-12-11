"use client";

import { MotionPanelSwap } from "@/shared/motion";
import PolicyTabSwitcher from "../components/PolicyTabSwitcher";
import PolicyToolbar from "../components/PolicyToolbar";
import PolicyTableOfContents from "../components/PolicyTableOfContents";
import PolicyContent from "../components/PolicyContent";
import { usePolicySection } from "../hooks/usePolicySection";

export default function PolicySection() {
  const {
    activeTab,
    searchQuery,
    setSearchQuery,
    activeSection,
    filteredSections,
    handleTabChange,
    handleShare,
    handlePrint,
    handleSectionClick,
    handleClearSearch,
  } = usePolicySection();

  return (
    <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <h1 className="siklo-display mb-4 text-4xl text-foreground sm:text-5xl">
          Legal &amp; Policy Center
        </h1>
        <p className="text-sm leading-relaxed text-neutral-subtext sm:text-base">
          How we protect your information and the terms governing your use of
          Siklo.
        </p>
      </div>

      <div className="mb-10 flex flex-col items-stretch justify-between gap-4 border-b border-neutral-border pb-6 sm:flex-row sm:items-center">
        <PolicyTabSwitcher activeTab={activeTab} onTabChange={handleTabChange} />
        <PolicyToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onPrint={handlePrint}
          onShare={handleShare}
        />
      </div>

      <MotionPanelSwap panelKey={activeTab}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <PolicyTableOfContents
            sections={filteredSections}
            activeSection={activeSection}
            onSectionClick={handleSectionClick}
          />
          <PolicyContent
            activeTab={activeTab}
            sections={filteredSections}
            searchQuery={searchQuery}
            onClearSearch={handleClearSearch}
          />
        </div>
      </MotionPanelSwap>
    </main>
  );
}
