"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { MotionPanelSwap, SIKLO_EASE } from "@/shared/motion";
import type { SimulatorDashboardProps } from "../../types/simulator.types";
import SimulatorMemberRow from "./SimulatorMemberRow";
import { Play, RotateCcw, ArrowLeft, Landmark } from "lucide-react";
import {
  CycleMilestoneSeal,
  PayoutCelebrationAccent,
} from "@/shared/components/delight";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";

export default function SimulatorDashboard({
  state,
  onNext,
  onReset,
  onBack,
}: SimulatorDashboardProps) {
  const { currentRound, config, members } = state;
  const simulationFinished = currentRound > config.membersCount;

  const currentRecipient = useMemo(
    () => members.find((m) => m.payoutRound === currentRound),
    [members, currentRound],
  );

  const potSize = useMemo(
    () => config.contributionAmount * config.membersCount,
    [config.contributionAmount, config.membersCount],
  );

  const completedRounds = Math.min(currentRound - 1, config.membersCount);
  const progressPercent = Math.round(
    (completedRounds / Math.max(config.membersCount, 1)) * 100,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {simulationFinished ? (
            "Simulation Complete"
          ) : (
            <span className="inline-flex items-center gap-1.5 siklo-tabular">
              <span>Round</span>
              <OdometerNumber value={currentRound} />
              <span>of {config.membersCount}</span>
            </span>
          )}
        </h3>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-[border-color,color,transform] duration-150 hover:border-brand-accent hover:text-brand-accent active:scale-[0.98]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Adjust Settings
        </button>
      </div>

      <OpticalSurface
        tone="anchor"
        spotlightSize={500}
        className="siklo-surface-anchor flex flex-col gap-5 rounded-sm p-6 shadow-elevated sm:p-8"
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            {simulationFinished ? (
              <CycleMilestoneSeal size={28} tone="teal" variant="complete" />
            ) : (
              <Landmark className="h-6 w-6 shrink-0 text-teal-400" />
            )}
            <div>
              <div className="text-xs font-medium tracking-[0.02em] text-surface-inverse-muted">
                Total Payout Pot
              </div>
              <div className="siklo-metric mt-0.5 text-3xl text-surface-inverse-foreground sm:text-4xl">
                <OdometerNumber
                  value={potSize}
                  prefix="₱"
                  prefixClassName="text-teal-400"
                />
              </div>
            </div>
          </div>

          <div className="siklo-tabular text-xs font-semibold text-surface-inverse-muted">
            ₱{config.contributionAmount.toLocaleString()} ×{" "}
            {config.membersCount} Members
          </div>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-sm bg-white/10">
          <motion.div
            className="h-full w-full origin-left rounded-sm bg-teal-400/85"
            initial={false}
            animate={{
              scaleX: (simulationFinished ? 100 : progressPercent) / 100,
            }}
            transition={{ duration: 0.36, ease: SIKLO_EASE }}
          />
        </div>

        <div className="border-t border-surface-inverse-border pt-4">
          <MotionPanelSwap panelKey={simulationFinished ? "done" : currentRound}>
            {simulationFinished ? (
              <PayoutCelebrationAccent
                surface="anchor"
                compact
                title="Full circle settled: every balance returned to ₱0"
                badge="Cycle Complete"
                description={`Every member contributed equally and received their full ₱${potSize.toLocaleString()} payout pot.`}
              />
            ) : currentRecipient ? (
              <p className="text-sm font-medium leading-relaxed text-surface-inverse-muted">
                <span>
                  <strong className="text-surface-inverse-foreground">
                    {currentRecipient.name}
                  </strong>{" "}
                  receives{" "}
                  <strong className="siklo-tabular text-teal-400">
                    +₱
                    {(
                      config.contributionAmount *
                      (config.membersCount - 1)
                    ).toLocaleString()}
                  </strong>{" "}
                  net (₱{potSize.toLocaleString()} total pot minus own ₱
                  {config.contributionAmount.toLocaleString()} share) as the
                  other {config.membersCount - 1} members contribute{" "}
                  <strong className="siklo-tabular text-surface-inverse-foreground">
                    ₱{config.contributionAmount.toLocaleString()}
                  </strong>
                  .
                </span>
              </p>
            ) : null}
          </MotionPanelSwap>
        </div>
      </OpticalSurface>

      <div className="overflow-hidden rounded-sm border border-neutral-border bg-background">
        <div className="siklo-label hidden grid-cols-12 items-center border-b border-neutral-border bg-surface-sunken/50 px-6 py-2.5 text-neutral-subtext sm:grid">
          <span className="col-span-5">Member</span>
          <span className="col-span-4 text-right">This Round</span>
          <span className="col-span-3 text-right">Net Balance</span>
        </div>
        <div className="divide-y divide-neutral-border">
          {members.map((member) => (
            <SimulatorMemberRow
              key={member.id}
              member={member}
              amount={config.contributionAmount}
              isCurrentRecipient={member.payoutRound === currentRound}
              simulationFinished={simulationFinished}
              membersCount={config.membersCount}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 flex flex-col items-stretch gap-3 border-t border-neutral-border pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm border border-neutral-border bg-background py-3 text-sm font-semibold text-foreground transition-[background-color,transform] duration-150 hover:bg-surface-sunken/60 active:scale-[0.98]"
        >
          <RotateCcw className="h-4 w-4 text-neutral-subtext" />
          Restart Simulation
        </button>

        {!simulationFinished && (
          <button
            type="button"
            onClick={onNext}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent py-3 text-sm font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            Next Round
          </button>
        )}
      </div>
    </div>
  );
}
