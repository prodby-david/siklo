"use client";

import { ArrowRight, Check } from "lucide-react";
import { CycleMilestoneSeal } from "@/shared/components/delight";

interface GroupCycleActionBannerProps {
  hasStarted: boolean;
  isCycleDone: boolean;
  isOrganizer: boolean;
  isUserMember: boolean;
  isCurrentUserPaid: boolean;
  isCurrentUserPending: boolean;
  currentCycle: number;
  currentTurn: number;
  cycleDuration: number;
  maxMembers: number;
  membershipsCount: number;
  contributionAmount: number;
  totalPayout: number;
  onOpenPay?: () => void;
}

export default function GroupCycleActionBanner({
  hasStarted,
  isCycleDone,
  isUserMember,
  isCurrentUserPaid,
  isCurrentUserPending,
  currentCycle,
  currentTurn,
  cycleDuration,
  maxMembers,
  membershipsCount,
  contributionAmount,
  onOpenPay,
}: GroupCycleActionBannerProps) {
  const isGatheringDone = membershipsCount >= maxMembers || hasStarted;

  return (
    <div className="flex flex-col items-stretch justify-between gap-3 rounded-sm border border-neutral-border bg-card px-5 py-3.5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5 no-scrollbar sm:gap-3.5">
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold siklo-tabular ${
              isGatheringDone
                ? "bg-success-bg text-success"
                : "bg-brand-accent text-brand-accent-foreground"
            }`}
          >
            {isGatheringDone ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : "1"}
          </span>
          <span className="text-xs font-semibold text-foreground">
            Gathering{!hasStarted ? ` (${membershipsCount}/${maxMembers})` : ""}
          </span>
        </div>

        <div
          className={`h-px w-6 shrink-0 transition-colors duration-200 sm:w-10 ${
            hasStarted ? "bg-brand-accent/60" : "bg-neutral-border"
          }`}
        />

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[11px] font-bold siklo-tabular ${
              isCycleDone
                ? "bg-success-bg text-success"
                : hasStarted
                ? "bg-brand-accent text-brand-accent-foreground"
                : "bg-surface-sunken text-neutral-subtext"
            }`}
          >
            {isCycleDone ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : "2"}
          </span>
          <span
            className={`text-xs font-semibold siklo-tabular ${
              hasStarted ? "text-foreground" : "text-neutral-subtext"
            }`}
          >
            Rotation
            {hasStarted && !isCycleDone
              ? ` / Turn ${currentTurn}/${maxMembers}${cycleDuration > 1 ? ` (Cycle ${currentCycle}/${cycleDuration})` : ""}`
              : ""}
          </span>
        </div>

        <div
          className={`h-px w-6 shrink-0 transition-colors duration-200 sm:w-10 ${
            isCycleDone ? "bg-success/60" : "bg-neutral-border"
          }`}
        />

        <div className="flex shrink-0 items-center gap-2">
          {isCycleDone ? (
            <CycleMilestoneSeal size={24} tone="success" variant="complete" />
          ) : (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-surface-sunken text-[11px] font-bold text-neutral-subtext siklo-tabular">
              3
            </span>
          )}
          <span
            className={`text-xs font-semibold ${
              isCycleDone ? "text-success" : "text-neutral-subtext"
            }`}
          >
            {isCycleDone ? "Complete (All Settled)" : "Complete"}
          </span>
        </div>
      </div>

      {hasStarted && isUserMember && !isCycleDone && !isCurrentUserPaid && !isCurrentUserPending && onOpenPay && (
        <button
          type="button"
          onClick={onOpenPay}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-brand-accent px-3.5 text-xs font-bold text-brand-accent-foreground siklo-tabular transition-[background-color,transform] duration-150 hover:bg-brand-accent-hover active:scale-[0.98]"
        >
          <span>Pay ₱{contributionAmount.toLocaleString()}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      )}
    </div>
  );
}
