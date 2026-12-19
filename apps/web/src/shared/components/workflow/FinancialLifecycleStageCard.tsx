"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, BookCheck } from "lucide-react";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import type { FinancialLifecycleStageCardProps } from "@/shared/types/financial-workflow.types";

const STAGE_STATUS_BADGE_MAP: Record<string, string> = {
  "payment-submitted": "bg-warning-bg text-warning",
  "payment-verified": "bg-brand-accent-soft text-brand-accent",
  "payout-recorded": "bg-winner-payout-bg text-winner-payout",
  "payout-confirmed": "bg-success-bg text-success",
};

export default function FinancialLifecycleStageCard({
  stage,
  index,
}: FinancialLifecycleStageCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const statusBadgeClass =
    STAGE_STATUS_BADGE_MAP[stage.id] ?? "bg-brand-accent-soft text-brand-accent";

  return (
    <motion.article
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{
        duration: prefersReducedMotion ? 0.16 : 0.36,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.18),
        ease: SIKLO_EASE,
      }}
      className="flex h-full flex-col justify-between gap-5 rounded-sm border border-neutral-border bg-card p-6 transition-colors duration-150 hover:border-neutral-border-strong"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="siklo-label font-mono text-brand-accent">
            Stage {stage.step}
          </span>
          <span className="rounded-sm border border-neutral-border bg-surface-sunken/70 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
            {stage.actor}
          </span>
        </div>

        <h3 className="font-heading text-lg font-bold tracking-[-0.02em] text-foreground">
          {stage.title}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-neutral-subtext">
            Ledger
          </span>
          <span
            className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass}`}
          >
            {stage.ledgerStatus}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="siklo-surface-sunken p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5">
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-neutral-subtext" />
            <span className="siklo-label text-[11px] text-neutral-subtext">
              Outside Siklo
            </span>
          </div>
          <p className="text-pretty text-xs leading-relaxed text-foreground sm:text-sm">
            {stage.outsideSiklo}
          </p>
        </div>

        <div className="siklo-surface-accent p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5">
            <BookCheck className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
            <span className="siklo-label text-[11px] text-brand-accent">
              In Siklo Ledger
            </span>
          </div>
          <p className="text-pretty text-xs leading-relaxed text-foreground sm:text-sm">
            {stage.inSikloLedger}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
