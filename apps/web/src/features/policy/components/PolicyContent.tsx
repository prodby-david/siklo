import {
  POLICY_LAST_UPDATED,
  POLICY_VERSION,
} from "@siklo/shared-schemas";
import type { PolicyContentProps } from "../types/policy.types";

export default function PolicyContent({
  activeTab,
  sections,
}: PolicyContentProps) {
  return (
    <div className="relative z-10 min-w-0 lg:col-span-9">
      <div className="rounded-sm border border-neutral-border bg-card p-6 sm:p-10 lg:p-12">
        <div className="mb-10 border-b border-neutral-border pb-6">
          <h2 className="siklo-display text-2xl text-foreground sm:text-3xl">
            {activeTab === "privacy" ? "Privacy Policy" : "Terms of Service"}
          </h2>
          <p className="siklo-label mt-2 text-neutral-subtext">
            Last Updated: {POLICY_LAST_UPDATED} · Version {POLICY_VERSION}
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
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
