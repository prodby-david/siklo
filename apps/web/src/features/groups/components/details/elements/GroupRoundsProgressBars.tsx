import { HandCoins, Users } from "lucide-react";
import { CycleProgressRing, OdometerNumber } from "@/shared/components/overdrive";
import type { GroupRoundsProgressBarsProps } from "@/features/groups/types/showcase.types";

export default function GroupRoundsProgressBars({
  currentTurn,
  verifiedPaymentsCount,
  maxMembers,
  progressPercent,
  organizerFeeAmount,
  paidOrganizerFeeCount,
  nonOrganizerCount,
  feeProgressPercent,
}: GroupRoundsProgressBarsProps) {
  const roundedProgress = Math.round(progressPercent);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 rounded-sm border border-neutral-border/80 bg-surface-sunken/45 p-4">
        <CycleProgressRing
          progress={progressPercent}
          segments={maxMembers}
          size={52}
          strokeWidth={4.5}
          tone="accent"
          label={`${verifiedPaymentsCount} of ${maxMembers} contributions completed`}
        >
          <OdometerNumber
            value={roundedProgress}
            suffix="%"
            className="text-[11px] font-bold text-foreground"
          />
        </CycleProgressRing>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-foreground min-w-0">
              <Users className="h-3.5 w-3.5 shrink-0 text-brand-accent" />
              <span className="truncate">
                Active Turn #{currentTurn} Contribution Progress
              </span>
            </span>
            <span className="shrink-0 font-bold text-brand-accent siklo-tabular">
              {verifiedPaymentsCount} / {maxMembers} Paid
            </span>
          </div>
          <progress
            className="siklo-progress block h-2"
            value={progressPercent}
            max={100}
            aria-label={`${verifiedPaymentsCount} of ${maxMembers} contributions completed`}
          />
        </div>
      </div>

      {organizerFeeAmount > 0 && (
        <div className="space-y-2 rounded-sm border border-warning/25 bg-warning-bg/55 p-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-foreground siklo-tabular">
              <HandCoins className="h-3.5 w-3.5 text-warning" /> One-Time
              Organizer Fee Progress (₱{organizerFeeAmount.toLocaleString()} /
              member)
            </span>
            <span className="font-bold text-warning siklo-tabular">
              {paidOrganizerFeeCount} / {nonOrganizerCount} Paid
            </span>
          </div>
          <progress
            className="siklo-progress siklo-progress-warning block h-2"
            value={feeProgressPercent}
            max={100}
            aria-label={`${paidOrganizerFeeCount} of ${nonOrganizerCount} organizer fees paid`}
          />
        </div>
      )}
    </div>
  );
}
