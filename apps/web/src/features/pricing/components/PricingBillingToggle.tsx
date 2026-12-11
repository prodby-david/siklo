"use client";

import { motion } from "framer-motion";
import { SIKLO_SPRING } from "@/shared/motion";
import { PricingBillingToggleProps } from "../types/pricing.types";

export default function PricingBillingToggle({
  interval,
  onToggle,
}: PricingBillingToggleProps) {
  const isYearly = interval === "YEARLY";

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-sm border border-neutral-border bg-card px-4 py-2">
      <button
        type="button"
        onClick={() => isYearly && onToggle()}
        className={`cursor-pointer text-xs font-semibold transition-colors sm:text-sm ${
          !isYearly ? "text-foreground" : "text-neutral-subtext hover:text-foreground"
        }`}
      >
        Monthly Billing
      </button>

      <button
        type="button"
        onClick={onToggle}
        className="relative flex h-6 w-11 cursor-pointer items-center rounded-sm border border-neutral-border-strong bg-surface-sunken p-0.5 transition-[border-color,background-color,transform] duration-150 hover:border-brand-accent/60 active:scale-[0.96]"
        aria-label="Toggle billing interval"
        aria-pressed={isYearly}
      >
        <motion.div
          animate={{ x: isYearly ? 20 : 2 }}
          transition={SIKLO_SPRING.snappy}
          className="h-4 w-4 rounded-sm bg-brand-accent"
        />
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => !isYearly && onToggle()}
          className={`cursor-pointer text-xs font-semibold transition-colors sm:text-sm ${
            isYearly ? "text-foreground" : "text-neutral-subtext hover:text-foreground"
          }`}
        >
          Annual Billing
        </button>
        <span
          className={`rounded-sm text-xs font-semibold transition-[background-color,color,padding] duration-200 ${
            isYearly
              ? "bg-brand-accent-soft px-2 py-0.5 text-brand-accent"
              : "px-0.5 py-0.5 text-brand-accent/85"
          }`}
        >
          Save up to 20%
        </span>
      </div>
    </div>
  );
}
