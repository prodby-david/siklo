import { Search } from "lucide-react";
import type { PolicyContentProps } from "../types/policy.types";

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;

  const parts = text.split(new RegExp(`(${query})`, "gi"));

  return (
    <span>
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={index}
            className="rounded-sm bg-warning-bg px-1 text-foreground"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}

export default function PolicyContent({
  activeTab,
  sections,
  searchQuery,
  onClearSearch,
}: PolicyContentProps) {
  return (
    <div className="relative z-10 min-w-0 lg:col-span-9">
      <div className="rounded-sm border border-neutral-border bg-card p-6 sm:p-10 lg:p-12">
        <div className="mb-10 border-b border-neutral-border pb-6">
          <h2 className="siklo-display text-2xl text-foreground sm:text-3xl">
            {activeTab === "privacy" ? "Privacy Policy" : "Terms of Service"}
          </h2>
          <p className="siklo-label mt-2 text-neutral-subtext">
            Last Updated: July 2, 2026
          </p>
        </div>

        <div className="divide-y divide-neutral-border">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 py-8 first:pt-0 last:pb-0"
            >
              <h3 className="font-heading mb-3.5 text-lg font-bold tracking-[-0.02em] text-foreground sm:text-xl">
                {section.title}
              </h3>
              <div className="siklo-prose flex flex-col gap-3.5">
                {section.paragraphs.map((para, i) => (
                  <p
                    key={i}
                    className="text-sm leading-[1.8] text-neutral-subtext sm:text-[15px]"
                  >
                    <HighlightedText text={para} query={searchQuery} />
                  </p>
                ))}
              </div>
            </section>
          ))}

          {sections.length === 0 && (
            <div className="py-12 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-neutral-subtext/50" />
              <p className="text-base font-bold text-foreground">
                No matches found
              </p>
              <p className="mt-1 text-sm text-neutral-subtext">
                We couldn&apos;t find any sections matching &quot;{searchQuery}
                &quot;. Try adjusting your keywords.
              </p>
              <button
                type="button"
                onClick={onClearSearch}
                className="mt-5 cursor-pointer rounded-sm bg-brand-accent px-5 py-2.5 text-xs font-semibold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
