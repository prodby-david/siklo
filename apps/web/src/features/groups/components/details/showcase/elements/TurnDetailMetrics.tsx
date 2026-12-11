import formatDate from "@/shared/utils/formatDate";
import { CycleProgressRing, OdometerNumber } from "@/shared/components/overdrive";
import type { TurnDetailMetricsProps } from "@/features/groups/types/showcase.types";

export default function TurnDetailMetrics({
  selectedTurn,
  maxMembers,
  poolTotal,
  calculatedPayoutDate,
  latePenaltyRate = 0,
  gracePeriodDays = 0,
  accruedPenalty = 0,
  paidPenalty = 0,
  daysOverdue = 0,
}: TurnDetailMetricsProps) {
  const rotationProgress = (selectedTurn / Math.max(1, maxMembers)) * 100;

  return (
    <div className="space-y-3">
      <div className="siklo-surface-accent flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <CycleProgressRing
            progress={rotationProgress}
            segments={maxMembers}
            size={44}
            strokeWidth={4}
            tone="accent"
            label={`Turn ${selectedTurn} of ${maxMembers}`}
          >
            <span className="text-[11px] font-bold text-brand-accent siklo-tabular">
              #{selectedTurn}
            </span>
          </CycleProgressRing>
          <div className="space-y-0.5 min-w-0">
            <span className="block text-xs font-semibold text-foreground/80">
              Total Lump Sum Payout
            </span>
            <span className="block text-[11px] font-semibold text-brand-accent siklo-tabular">
              Turn #{selectedTurn} of {maxMembers}
            </span>
          </div>
        </div>
        <span className="siklo-metric text-2xl text-brand-accent sm:text-3xl">
          <OdometerNumber
            value={poolTotal}
            prefix="₱"
            prefixClassName="opacity-85"
          />
        </span>
      </div>

      <div className="divide-y divide-neutral-border/75 text-xs sm:text-sm">
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <span className="font-medium text-neutral-subtext">
            Target Payout Date
          </span>
          <span className="font-semibold text-foreground siklo-tabular">
            {calculatedPayoutDate ? formatDate(calculatedPayoutDate) : "Not started"}
          </span>
        </div>

        {latePenaltyRate > 0 && accruedPenalty > 0 && (
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="font-semibold text-warning">
              Overdue Late Penalty
            </span>
            <span className="font-bold text-warning siklo-tabular">
              +₱{accruedPenalty.toLocaleString()} ({daysOverdue}d overdue)
            </span>
          </div>
        )}

        {latePenaltyRate > 0 && paidPenalty > 0 && (
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="font-medium text-neutral-subtext">
              Late Penalty Included
            </span>
            <span className="font-semibold text-foreground siklo-tabular">
              ₱{paidPenalty.toLocaleString()}
            </span>
          </div>
        )}

        {latePenaltyRate > 0 && accruedPenalty === 0 && paidPenalty === 0 && (
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="font-medium text-neutral-subtext">
              Daily Late Penalty
            </span>
            <span className="font-semibold text-foreground siklo-tabular">
              {latePenaltyRate}% / day
              {gracePeriodDays > 0 ? ` (${gracePeriodDays}d grace)` : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
