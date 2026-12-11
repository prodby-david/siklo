"use client";

import Link from "next/link";
import { Check, X, Flame } from "lucide-react";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";
import { PricingPlan, BillingInterval } from "../types/pricing.types";

interface PricingCardProps {
  plan: PricingPlan;
  interval: BillingInterval;
  index?: number;
}

export default function PricingCard({
  plan,
  interval,
}: PricingCardProps) {
  const price = interval === "YEARLY" ? plan.yearlyPrice : plan.monthlyPrice;
  const isFeatured = Boolean(plan.isPopular);

  return (
    <OpticalSurface
      tone={isFeatured ? "anchor" : "surface"}
      disabled={!isFeatured}
      spotlightSize={480}
      className={`relative flex min-w-0 flex-col justify-between rounded-sm p-7 text-left transition-colors duration-150 sm:p-8 ${
        isFeatured
          ? "siklo-surface-anchor z-10 shadow-elevated lg:-translate-y-2"
          : "border border-neutral-border bg-card"
      }`}
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className={`siklo-display text-xl font-bold tracking-[-0.02em] sm:text-2xl ${
                isFeatured ? "text-surface-inverse-foreground" : "text-foreground"
              }`}
            >
              {plan.name}
            </h3>

            {isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-teal-400/35 bg-teal-400/15 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                <Flame className="h-3.5 w-3.5 text-teal-400" /> Most Popular
              </span>
            )}
          </div>

          <p
            className={`min-h-[42px] text-pretty text-sm leading-[1.65] ${
              isFeatured
                ? "tracking-[0.005em] text-surface-inverse-muted"
                : "text-neutral-subtext"
            }`}
          >
            {plan.description}
          </p>
        </div>

        <div
          className={`flex flex-wrap items-baseline gap-1.5 border-b pb-6 ${
            isFeatured ? "border-surface-inverse-border" : "border-neutral-border"
          }`}
        >
          <span
            className={`siklo-metric inline-flex items-baseline text-4xl sm:text-5xl ${
              isFeatured ? "text-surface-inverse-foreground" : "text-foreground"
            }`}
          >
            <OdometerNumber
              value={price}
              prefix="₱"
              prefixClassName={isFeatured ? "text-teal-400" : "text-brand-accent"}
            />
          </span>
          <span
            className={`text-xs font-medium ${
              isFeatured ? "text-surface-inverse-muted" : "text-neutral-subtext"
            }`}
          >
            {interval === "YEARLY" && plan.monthlyPrice > 0
              ? "/ mo (billed yearly)"
              : "/ month"}
          </span>
        </div>

        <ul className="space-y-3">
          {plan.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm leading-snug">
              {feature.included ? (
                <Check
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isFeatured ? "text-teal-400" : "text-brand-accent"
                  }`}
                />
              ) : (
                <X
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isFeatured
                      ? "text-surface-inverse-muted/45"
                      : "text-neutral-subtext/45"
                  }`}
                />
              )}
              <span
                className={
                  feature.included
                    ? isFeatured
                      ? "font-normal tracking-[0.005em] text-surface-inverse-foreground/95"
                      : "font-normal text-foreground"
                    : isFeatured
                      ? "text-surface-inverse-muted/55"
                      : "text-neutral-subtext/60"
                }
              >
                {feature.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={plan.ctaHref}
        className={`mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-sm px-5 text-center text-sm font-bold tracking-[-0.01em] transition-colors duration-150 ${
          plan.isComingSoon
            ? isFeatured
              ? "pointer-events-none cursor-not-allowed border border-surface-inverse-border bg-white/10 text-surface-inverse-muted"
              : "pointer-events-none cursor-not-allowed border border-neutral-border bg-surface-sunken text-neutral-subtext"
            : "cursor-pointer bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover"
        }`}
      >
        {plan.ctaText}
      </Link>
    </OpticalSurface>
  );
}
