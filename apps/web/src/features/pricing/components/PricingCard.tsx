"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";
import type { BillingInterval, PricingPlan } from "../types/pricing.types";

interface PricingCardProps {
  plan: PricingPlan;
  interval: BillingInterval;
}

export default function PricingCard({ plan, interval }: PricingCardProps) {
  const price = interval === "YEARLY" ? plan.yearlyPrice : plan.monthlyPrice;
  const isComingSoon = Boolean(plan.isComingSoon);
  const ctaClassName = `mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-sm px-5 text-center text-sm font-bold tracking-[-0.01em] transition-colors duration-150 ${
    isComingSoon
      ? "cursor-not-allowed border border-neutral-border bg-surface-sunken text-neutral-subtext opacity-80"
      : "cursor-pointer bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover"
  }`;

  return (
    <OpticalSurface
      tone="surface"
      disabled={isComingSoon}
      spotlightSize={480}
      className={`relative flex min-w-0 flex-col justify-between rounded-sm p-7 text-left transition-colors duration-150 sm:p-8 ${
        isComingSoon
          ? "border border-neutral-border bg-card"
          : "border border-brand-accent/50 bg-card shadow-elevated"
      }`}
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="siklo-display text-xl font-bold tracking-[-0.02em] text-foreground sm:text-2xl">
              {plan.name}
            </h3>

            {plan.badgeText && (
              <span
                className={`inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-semibold ${
                  isComingSoon
                    ? "border-neutral-border bg-surface-sunken text-neutral-subtext"
                    : "border-brand-accent/30 bg-brand-accent-soft text-brand-accent"
                }`}
              >
                {plan.badgeText}
              </span>
            )}
          </div>

          <p className="min-h-[42px] text-pretty text-sm leading-[1.65] text-neutral-subtext">
            {plan.description}
          </p>
        </div>

        <div className="flex flex-wrap items-baseline gap-1.5 border-b border-neutral-border pb-6">
          <span className="siklo-metric inline-flex items-baseline text-4xl text-foreground sm:text-5xl">
            <OdometerNumber
              value={price}
              prefix="₱"
              prefixClassName="text-brand-accent"
            />
          </span>
          <span className="text-xs font-medium text-neutral-subtext">
            {interval === "YEARLY" && plan.monthlyPrice > 0
              ? "/ mo (billed yearly)"
              : "/ month"}
          </span>
        </div>

        <ul className="space-y-3">
          {plan.features.map((feature) => (
            <li
              key={feature.text}
              className="flex items-start gap-2.5 text-sm leading-snug"
            >
              {feature.included ? (
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent"
                  aria-hidden="true"
                />
              ) : (
                <X
                  className="mt-0.5 h-4 w-4 shrink-0 text-neutral-subtext/45"
                  aria-hidden="true"
                />
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={
                    feature.included
                      ? "font-normal text-foreground"
                      : "text-neutral-subtext/60"
                  }
                >
                  {feature.text}
                </span>
                {feature.isPlanned && (
                  <span className="inline-flex items-center rounded-sm border border-neutral-border bg-surface-sunken px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-subtext">
                    Planned
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {isComingSoon || !plan.ctaHref ? (
        <button type="button" disabled className={ctaClassName}>
          {plan.ctaText}
        </button>
      ) : (
        <Link href={plan.ctaHref} className={ctaClassName}>
          {plan.ctaText}
        </Link>
      )}
    </OpticalSurface>
  );
}
