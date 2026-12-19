"use client";

import { Fragment } from "react";
import { Check, Minus } from "lucide-react";
import { RevealSection } from "@/shared/motion";
import { PRICING_COMPARISON_DATA } from "../constants/pricing.constants";
import type { ComparisonCellValue } from "../types/pricing.types";

function ComparisonCell({
  value,
  checkColor,
}: {
  value: ComparisonCellValue;
  checkColor: string;
}) {
  if (typeof value === "boolean") {
    return value ? (
      <>
        <Check
          className={`mx-auto h-4 w-4 shrink-0 ${checkColor}`}
          aria-hidden="true"
        />
        <span className="sr-only">Included</span>
      </>
    ) : (
      <>
        <Minus
          className="mx-auto h-4 w-4 shrink-0 text-neutral-subtext/40"
          aria-hidden="true"
        />
        <span className="sr-only">Not included</span>
      </>
    );
  }

  if (value === "PLANNED") {
    return (
      <span className="inline-flex items-center rounded-sm border border-neutral-border bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-subtext">
        Planned
      </span>
    );
  }

  return (
    <span className="siklo-tabular text-xs font-semibold text-foreground sm:text-sm">
      {value}
    </span>
  );
}

export default function PricingComparisonTable() {
  return (
    <RevealSection className="flex w-full flex-col gap-8 border-t border-neutral-border pt-16">
      <h2 className="siklo-display mx-auto max-w-2xl text-center text-3xl text-foreground sm:text-4xl">
        Compare All Plan Features
      </h2>

      <div className="w-full overflow-x-auto rounded-sm border border-neutral-border bg-card">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-neutral-border bg-surface-sunken/55">
              <th className="siklo-label sticky left-0 z-10 w-2/5 bg-surface-sunken p-5 text-neutral-subtext">
                Feature
              </th>
              <th className="w-1/5 p-5 text-center">
                <span className="siklo-label block text-foreground">Starter</span>
                <span className="mt-1 block text-[11px] font-semibold text-brand-accent">
                  Active
                </span>
              </th>
              <th className="w-1/5 p-5 text-center">
                <span className="siklo-label block text-foreground">Pro</span>
                <span className="mt-1 block text-[11px] font-medium text-neutral-subtext">
                  Coming Soon
                </span>
              </th>
              <th className="w-1/5 p-5 text-center">
                <span className="siklo-label block text-foreground">Premium</span>
                <span className="mt-1 block text-[11px] font-medium text-neutral-subtext">
                  Coming Soon
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {PRICING_COMPARISON_DATA.map((section) => (
              <Fragment key={section.category}>
                <tr className="border-b border-neutral-border bg-surface-sunken/35">
                  <td
                    colSpan={4}
                    className="siklo-label px-5 py-2.5 text-neutral-subtext"
                  >
                    {section.category}
                  </td>
                </tr>
                {section.features.map((feature) => (
                  <tr
                    key={feature.name}
                    className="border-b border-neutral-border/60 transition-colors hover:bg-surface-sunken/30"
                  >
                    <td className="sticky left-0 z-10 bg-card px-5 py-4 text-sm font-medium text-foreground">
                      {feature.name}
                    </td>
                    <td className="px-5 py-4 text-center text-sm text-neutral-subtext">
                      <ComparisonCell
                        value={feature.starter}
                        checkColor="text-brand-accent"
                      />
                    </td>
                    <td className="px-5 py-4 text-center text-sm">
                      <ComparisonCell
                        value={feature.pro}
                        checkColor="text-brand-accent"
                      />
                    </td>
                    <td className="px-5 py-4 text-center text-sm">
                      <ComparisonCell
                        value={feature.premium}
                        checkColor="text-brand-gold"
                      />
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </RevealSection>
  );
}
