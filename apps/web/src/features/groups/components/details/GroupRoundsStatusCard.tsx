"use client";

import {
  Layers,
  Clock,
  CheckCircle2,
} from "lucide-react";
import type { GroupRoundsStatusCardProps } from "@/features/groups/types/showcase.types";
import { useGroupRoundsStatus } from "@/features/groups/hooks/useGroupRoundsStatus";
import GroupRoundsSummaryCards from "./elements/GroupRoundsSummaryCards";
import GroupRoundsProgressBars from "./elements/GroupRoundsProgressBars";

export default function GroupRoundsStatusCard({
  hasStarted,
  isCycleDone,
  currentCycle,
  currentTurn,
  maxMembers,
  cycleDuration,
  contributionAmount,
  organizerId,
  organizerFeeAmount = 0,
  rounds = [],
  payments = [],
  memberships = [],
}: GroupRoundsStatusCardProps) {
  const {
    effectiveMemberCount,
    contributionNum,
    poolTotal,
    organizerFeeNum,
    activeBeneficiaryName,
    verifiedPaymentsCount,
    progressPercent,
    nonOrganizerMembers,
    paidOrganizerFeeCount,
    feeProgressPercent,
    isRoundDisbursed,
    isRoundReceived,
    isRoundAllPaid,
  } = useGroupRoundsStatus({
    rounds,
    currentCycle,
    currentTurn,
    memberships,
    organizerId,
    organizerFeeAmount,
    payments,
    maxMembers,
    contributionAmount,
    hasStarted,
  });

  return (
    <section className="space-y-5 rounded-sm border border-neutral-border bg-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-border/80 pb-4 sm:flex-row sm:items-center">
        <h2 className="siklo-display flex items-center gap-2 text-base text-foreground sm:text-lg">
          <Layers className="h-4 w-4 text-neutral-subtext" />
          <span>Rounds & Status</span>
        </h2>

        <div className="flex items-center gap-2">
          {isCycleDone ? (
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-success-bg/80 px-3 py-1 text-xs font-semibold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> All Cycles Completed
            </span>
          ) : hasStarted ? (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-neutral-border bg-surface-sunken px-3 py-1 text-xs font-semibold text-foreground siklo-tabular">
              Active Cycle {currentCycle} of {cycleDuration}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-warning-bg/80 px-3 py-1 text-xs font-semibold text-warning">
              <Clock className="h-3.5 w-3.5" /> Unstarted / Pending
            </span>
          )}
        </div>
      </div>

      <GroupRoundsSummaryCards
        maxMembers={effectiveMemberCount}
        contributionAmount={contributionNum}
        poolTotal={poolTotal}
        hasStarted={hasStarted}
        activeBeneficiaryName={activeBeneficiaryName}
        currentTurn={currentTurn}
        isCycleDone={isCycleDone}
        isRoundReceived={isRoundReceived}
        isRoundDisbursed={isRoundDisbursed}
        isRoundAllPaid={isRoundAllPaid}
        verifiedPaymentsCount={verifiedPaymentsCount}
      />

      {hasStarted && !isCycleDone && (
        <GroupRoundsProgressBars
          currentTurn={currentTurn}
          verifiedPaymentsCount={verifiedPaymentsCount}
          maxMembers={effectiveMemberCount}
          progressPercent={progressPercent}
          organizerFeeAmount={organizerFeeNum}
          paidOrganizerFeeCount={paidOrganizerFeeCount}
          nonOrganizerCount={nonOrganizerMembers.length}
          feeProgressPercent={feeProgressPercent}
        />
      )}
    </section>
  );
}
