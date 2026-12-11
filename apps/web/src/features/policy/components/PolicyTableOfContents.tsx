import { PolicyTableOfContentsProps } from "../types/policy.types";

export default function PolicyTableOfContents({
  sections,
  activeSection,
  onSectionClick,
}: PolicyTableOfContentsProps) {
  return (
    <aside className="relative z-10 hidden lg:col-span-3 lg:block">
      <div className="sticky top-24 max-h-[calc(100dvh-7.5rem)] overflow-y-auto rounded-sm border border-neutral-border bg-card p-5 no-scrollbar">
        <h2 className="siklo-label mb-4 text-neutral-subtext">
          Table of Contents
        </h2>
        <nav className="flex flex-col gap-1 border-l border-neutral-border pl-2">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSectionClick(section.id)}
                className={`cursor-pointer rounded-sm px-3 py-2 text-left text-[13px] leading-snug transition-colors ${
                  isActive
                    ? "bg-surface-sunken font-semibold text-foreground"
                    : "font-normal text-neutral-subtext hover:bg-surface-sunken/50 hover:text-foreground"
                }`}
              >
                {section.title}
              </button>
            );
          })}
          {sections.length === 0 && (
            <p className="px-3 py-2 text-xs italic text-neutral-subtext">
              No sections match search
            </p>
          )}
        </nav>
      </div>
    </aside>
  );
}
