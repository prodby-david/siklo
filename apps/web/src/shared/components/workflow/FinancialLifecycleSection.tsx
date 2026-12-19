"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Info, ShieldCheck } from "lucide-react";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import {
  FINANCIAL_LIFECYCLE_STAGES,
  NON_CUSTODIAL_BOUNDARY,
} from "@/shared/constants/financial-workflow.constants";
import FinancialLifecycleStageCard from "@/shared/components/workflow/FinancialLifecycleStageCard";
import type { FinancialLifecycleSectionProps } from "@/shared/types/financial-workflow.types";

export default function FinancialLifecycleSection({
  title = "4-Stage Non-Custodial Financial Lifecycle",
  subtitle = "Every peso moves directly between members and organizers outside Siklo, while every proof, verification, disbursement, and receipt is tracked transparently in the shared ledger.",
  stages = FINANCIAL_LIFECYCLE_STAGES,
}: FinancialLifecycleSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex w-full flex-col gap-10">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
        <span className="siklo-label text-brand-accent">
          How Money &amp; Proof Flow
        </span>
        <h2 className="siklo-display text-3xl text-foreground sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        <p className="max-w-2xl text-pretty text-sm font-normal leading-relaxed text-neutral-subtext sm:text-base">
          {subtitle}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SIKLO_VIEWPORT}
        transition={{
          duration: prefersReducedMotion ? 0.16 : 0.38,
          ease: SIKLO_EASE,
        }}
        className="siklo-surface-anchor flex flex-col gap-4 rounded-sm border border-surface-inverse-border p-6 shadow-elevated sm:flex-row sm:items-start sm:gap-5 sm:p-8"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-white/[0.08]">
          <ShieldCheck className="h-5 w-5 text-teal-400" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="siklo-label text-teal-400">
            {NON_CUSTODIAL_BOUNDARY.headline}
          </span>
          <p className="text-pretty text-sm leading-relaxed text-surface-inverse-foreground sm:text-base">
            {NON_CUSTODIAL_BOUNDARY.summary}
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage, index) => (
          <FinancialLifecycleStageCard
            key={stage.id}
            stage={stage}
            index={index}
          />
        ))}
      </div>

      <div className="rounded-sm border border-neutral-border bg-card p-6 sm:p-7">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {NON_CUSTODIAL_BOUNDARY.notes.map((note, index) => (
            <div key={note} className="flex items-start gap-3">
              <div className="mt-0.5 flex shrink-0 items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-brand-accent" />
                <span className="siklo-label font-mono text-brand-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-pretty text-xs leading-relaxed text-neutral-subtext sm:text-sm">
                {note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
