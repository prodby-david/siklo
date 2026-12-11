"use client";

import { Fragment } from "react";
import { Check, Minus } from "lucide-react";
import { RevealSection } from "@/shared/motion";
import { PRICING_COMPARISON_DATA } from "../constants/pricing.constants";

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
              <th className="siklo-label w-1/5 p-5 text-center text-foreground">
                Starter
              </th>
              <th className="siklo-label w-1/5 bg-surface-inverse p-5 text-center text-teal-300">
                Pro
              </th>
              <th className="siklo-label w-1/5 p-5 text-center text-brand-gold">
                Premium
              </th>
            </tr>
          </thead>
          <tbody>
            {PRICING_COMPARISON_DATA.map((section, sectionIdx) => (
              <Fragment key={sectionIdx}>
                <tr className="border-b border-neutral-border bg-surface-sunken/35">
                  <td
                    colSpan={4}
                    className="siklo-label px-5 py-2.5 text-neutral-subtext"
                  >
                    {section.category}
                  </td>
                </tr>
                {section.features.map((feature, featureIdx) => (
                  <tr
                    key={featureIdx}
                    className="border-b border-neutral-border/60 transition-colors hover:bg-surface-sunken/30"
                  >
                    <td className="sticky left-0 z-10 bg-card px-5 py-4 text-sm font-medium text-foreground">
                      {feature.name}
                    </td>
                    <td className="px-5 py-4 text-center text-sm text-neutral-subtext">
                      {typeof feature.starter === "boolean" ? (
                        feature.starter ? (
                          <Check className="mx-auto h-4 w-4 shrink-0 text-success" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 shrink-0 text-neutral-subtext/40" />
                        )
                      ) : (
                        <span className="siklo-tabular text-xs font-semibold text-foreground sm:text-sm">
                          {feature.starter}
                        </span>
                      )}
                    </td>
                    <td className="bg-brand-accent-soft/25 px-5 py-4 text-center text-sm">
                      {typeof feature.pro === "boolean" ? (
                        feature.pro ? (
                          <Check className="mx-auto h-4 w-4 shrink-0 text-brand-accent" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 shrink-0 text-neutral-subtext/40" />
                        )
                      ) : (
                        <span className="siklo-tabular text-xs font-bold text-foreground sm:text-sm">
                          {feature.pro}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-center text-sm">
                      {typeof feature.premium === "boolean" ? (
                        feature.premium ? (
                          <Check className="mx-auto h-4 w-4 shrink-0 text-brand-gold" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 shrink-0 text-neutral-subtext/40" />
                        )
                      ) : (
                        <span className="siklo-tabular text-xs font-semibold text-foreground sm:text-sm">
                          {feature.premium}
                        </span>
                      )}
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
