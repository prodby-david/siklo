"use client";

import { ArrowLeft, Search } from "lucide-react";
import { MotionPanelSwap, RevealSection } from "@/shared/motion";
import HelpCategorySelector from "../components/HelpCategorySelector";
import HelpFaqAccordion from "../components/HelpFaqAccordion";
import HelpDirectContactCard from "../components/HelpDirectContactCard";
import SupportContactCard from "@/shared/components/support/SupportContactCard";
import HelpToolbar from "../components/HelpToolbar";
import { useHelpSection } from "../hooks/useHelpSection";

export default function HelpSection() {
  const {
    activeCategoryId,
    setActiveCategoryId,
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    currentCategory,
    currentFaqs,
    helpCategories,
  } = useHelpSection();

  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <h1 className="siklo-display mb-4 text-4xl text-foreground sm:text-5xl">
          Help &amp; Support Center
        </h1>
        <p className="mx-auto max-w-[54ch] text-pretty text-sm font-medium leading-[1.65] text-neutral-subtext sm:text-base">
          Find answers to frequently asked questions or reach support directly.
        </p>
      </div>

      <HelpToolbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {isSearching ? (
        <div className="mb-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="flex cursor-pointer items-center gap-2 text-xs font-bold text-brand-accent transition-opacity hover:opacity-85 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Categories
            </button>
            <span className="text-xs font-semibold text-neutral-subtext sm:text-sm">
              Found {searchResults.length} result(s) for &quot;{searchQuery}
              &quot;
            </span>
          </div>

          {searchResults.length > 0 ? (
            <HelpFaqAccordion items={searchResults.map((res) => res.item)} />
          ) : (
            <div className="rounded-sm border border-dashed border-neutral-border-strong bg-card py-14 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-neutral-subtext/50" />
              <p className="text-base font-bold text-foreground">
                No matching answers found
              </p>
              <p className="mt-1 text-sm text-neutral-subtext">
                Try searching for other terms or email our support team below.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mb-14">
          <HelpCategorySelector
            categories={helpCategories}
            activeCategoryId={activeCategoryId}
            onSelectCategory={setActiveCategoryId}
          />

          <MotionPanelSwap panelKey={activeCategoryId} className="mb-8">
            <h2 className="mb-5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {currentCategory?.name}
            </h2>
            <HelpFaqAccordion items={currentFaqs} />
          </MotionPanelSwap>
        </div>
      )}

      <RevealSection className="border-t border-neutral-border pt-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <HelpDirectContactCard />
          </div>
          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
            <SupportContactCard variant="sidebar" />
          </div>
        </div>
      </RevealSection>
    </main>
  );
}
