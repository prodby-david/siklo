import { PhilippinePeso, Users, Clock, Coins } from "lucide-react";
import { BILLING_CYCLE_LABELS } from "../../constants/billing-cycle.constants";
import { GroupStatsGridProps } from "../../types/group.types";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";

export default function GroupStatsGrid({
  contributionAmount,
  maxMembers,
  cycleDuration,
  billingCycle,
  membershipsCount,
  totalPayout,
  totalRounds,
}: GroupStatsGridProps) {
  const billingLabel =
    BILLING_CYCLE_LABELS[billingCycle as keyof typeof BILLING_CYCLE_LABELS] ||
    billingCycle;

  const filledPercentage = Math.min(
    100,
    (membershipsCount / maxMembers) * 100,
  );

  const baseContrib = Number(contributionAmount || 0);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <OpticalSurface
        tone="anchor"
        spotlightSize={400}
        className="siklo-surface-anchor flex min-w-0 flex-col justify-between gap-3 rounded-sm border border-surface-inverse-border p-5 sm:p-6 xl:col-span-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-[0.02em] text-surface-inverse-muted">
            Payout Per Round
          </span>
          <Coins className="h-5 w-5 shrink-0 text-teal-400" />
        </div>
        <p className="siklo-metric overflow-hidden text-2xl text-surface-inverse-foreground sm:text-3xl">
          <OdometerNumber
            value={totalPayout}
            prefix="₱"
            prefixClassName="text-teal-400"
            minimumFractionDigits={2}
            maximumFractionDigits={2}
          />
        </p>
        <span className="text-xs font-medium tracking-[0.005em] text-surface-inverse-muted siklo-tabular">
          ₱{baseContrib.toLocaleString()} × {maxMembers} members
        </span>
      </OpticalSurface>

      <div className="grid grid-cols-1 divide-y divide-neutral-border rounded-sm border border-neutral-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0 xl:col-span-8">
        <div className="flex min-w-0 flex-col justify-between gap-2.5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-subtext">
              Contribution Per Turn
            </span>
            <PhilippinePeso className="h-4 w-4 shrink-0 text-neutral-subtext" />
          </div>
          <p className="siklo-metric overflow-hidden text-2xl text-foreground">
            <OdometerNumber
              value={baseContrib}
              prefix="₱"
              prefixClassName="text-neutral-subtext"
              minimumFractionDigits={2}
              maximumFractionDigits={2}
            />
          </p>
          <span className="text-xs text-neutral-subtext">
            Due {billingLabel.toLowerCase()}
          </span>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-2.5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-subtext">
              Members Joined
            </span>
            <Users className="h-4 w-4 shrink-0 text-neutral-subtext" />
          </div>
          <p className="siklo-metric flex items-baseline gap-1 text-2xl text-foreground">
            <OdometerNumber value={membershipsCount} />
            <span className="text-sm font-medium tracking-normal text-neutral-subtext">
              / {maxMembers}
            </span>
          </p>
          <progress
            className="siklo-progress mt-1 block h-1.5"
            value={filledPercentage}
            max={100}
            aria-label={`${membershipsCount} of ${maxMembers} members joined`}
          />
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-2.5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-subtext">
              Total Rounds
            </span>
            <Clock className="h-4 w-4 shrink-0 text-neutral-subtext" />
          </div>
          <p className="siklo-metric flex items-baseline gap-1.5 text-2xl text-foreground">
            <OdometerNumber value={cycleDuration} />
            <span className="text-sm font-medium tracking-normal text-neutral-subtext">
              {cycleDuration === 1 ? "Cycle" : "Cycles"}
            </span>
          </p>
          <span className="text-xs text-neutral-subtext siklo-tabular">
            {totalRounds} total payout rounds
          </span>
        </div>
      </div>
    </div>
  );
}
