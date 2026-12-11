"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, CalendarDays, CheckCircle2, Clock } from "lucide-react";
import type { FloatingTrackerVisualizerProps } from "../types/hero.types";
import { defaultMembers, defaultStats } from "@/shared/constants/sampleData";
import { TRACKER_ITEMS } from "../constants/hero.constants";
import { MotionTabIndicator, SIKLO_EASE } from "@/shared/motion";
import {
  OdometerNumber,
  OpticalSurface,
  PerspectiveStage,
} from "@/shared/components/overdrive";

const CORE_LEDGER_PROOF_IDS = new Set([
  "shared-transparency",
  "fair-rotation",
  "payment-proof",
]);

export const FloatingTrackerVisualizer = ({
  members = defaultMembers,
  stats = defaultStats,
}: FloatingTrackerVisualizerProps) => {
  const visibleMembers = members.slice(0, 4);
  const defaultActiveMember =
    visibleMembers.find((member) => member.status === "current") ??
    visibleMembers[0];

  const [inspectedId, setInspectedId] = useState<string>(
    defaultActiveMember?.id ?? ""
  );

  const activeMember =
    visibleMembers.find((member) => member.id === inspectedId) ??
    defaultActiveMember;

  const paidCount = members.filter(
    (member) => member.status === "paid" || member.status === "current",
  ).length;

  const activeRound = activeMember ? activeMember.payoutTurn : paidCount;
  const progressRatio = Math.min(
    1,
    activeRound / Math.max(stats.activeMembersCount, 1),
  );

  const coreProofs = TRACKER_ITEMS.filter((item) =>
    CORE_LEDGER_PROOF_IDS.has(item.id),
  );

  return (
    <PerspectiveStage maxTilt={2.1} className="w-full">
      <OpticalSurface
        tone="anchor"
        spotlightSize={480}
        className="siklo-surface-anchor w-full overflow-hidden rounded-sm shadow-elevated"
      >
        <div className="relative z-10 border-b border-surface-inverse-border p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold tracking-[0.02em] text-teal-400">
                Active Cycle Payout Pool
              </span>
              <div className="siklo-metric text-4xl text-surface-inverse-foreground sm:text-5xl">
                <OdometerNumber
                  value={stats.totalPool}
                  prefix="₱"
                  prefixClassName="text-teal-400"
                />
              </div>
            </div>

            <div className="flex flex-col items-start gap-1 text-left sm:items-end sm:text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                <CalendarDays className="h-3.5 w-3.5 text-teal-400" />
                Next: {stats.nextPayoutDate}
              </span>
              <span className="siklo-tabular text-xs font-medium text-surface-inverse-muted">
                {stats.activeMembersCount} Members | {stats.onTimeRate}% On-Time
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-medium text-surface-inverse-muted">
              <span>Cycle Rotation Progress</span>
              <span className="siklo-tabular inline-flex items-center gap-1 font-semibold text-surface-inverse-foreground">
                <span>Round</span>
                <OdometerNumber value={activeRound} />
                <span>of {stats.activeMembersCount}</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-white/10">
              <motion.div
                className="h-full w-full origin-left rounded-sm bg-teal-400/85"
                initial={false}
                animate={{ scaleX: progressRatio }}
                transition={{ duration: 0.34, ease: SIKLO_EASE }}
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 divide-y divide-surface-inverse-border px-6 py-1 sm:px-7">
          {visibleMembers.map((member) => {
            const isCurrent = member.status === "current";
            const isPaid = member.status === "paid";
            const isInspected = activeMember?.id === member.id;

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => setInspectedId(member.id)}
                onMouseEnter={() => setInspectedId(member.id)}
                aria-pressed={isInspected}
                className="relative -mx-6 flex w-[calc(100%+3rem)] cursor-pointer items-center justify-between gap-3 px-6 py-3.5 text-left transition-colors sm:-mx-7 sm:w-[calc(100%+3.5rem)] sm:px-7"
              >
                {isInspected && (
                  <MotionTabIndicator
                    layoutId="hero-ledger-active-row"
                    className="pointer-events-none absolute inset-0 bg-white/[0.05]"
                  />
                )}
                <div className="relative z-10 flex min-w-0 items-center gap-3">
                  <span
                    className={`siklo-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-xs font-bold transition-colors ${
                      isCurrent
                        ? "border border-teal-400/40 bg-teal-400/15 text-teal-300"
                        : isPaid
                          ? "bg-white/[0.06] text-teal-400"
                          : "bg-white/[0.05] text-surface-inverse-muted"
                    }`}
                  >
                    #{member.payoutTurn}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-surface-inverse-foreground">
                      {member.name}
                    </div>
                    <div className="siklo-tabular text-xs text-surface-inverse-muted">
                      ₱{member.contributionAmount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {isCurrent ? (
                  <span className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-teal-400/35 bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-200">
                    <Award className="h-3.5 w-3.5 text-teal-400" />
                    Receiving Now
                  </span>
                ) : isPaid ? (
                  <span className="relative z-10 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-teal-300/90">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-400" />
                    Paid
                  </span>
                ) : (
                  <span className="relative z-10 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-surface-inverse-muted">
                    <Clock className="h-3.5 w-3.5" />
                    Upcoming
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-px border-t border-surface-inverse-border bg-white/[0.07] sm:grid-cols-3">
          {coreProofs.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-center gap-2.5 bg-surface-inverse px-4 py-3.5"
              >
                <IconComponent className="h-4 w-4 shrink-0 text-teal-400/85" />
                <div className="min-w-0">
                  <span className="siklo-tabular block truncate text-xs font-semibold text-surface-inverse-foreground">
                    {item.value(stats)}
                  </span>
                  <span className="block truncate text-xs text-surface-inverse-muted">
                    {item.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </OpticalSurface>
    </PerspectiveStage>
  );
};

export default FloatingTrackerVisualizer;
