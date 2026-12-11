import type { GroupRoundsSummaryCardsProps } from "@/features/groups/types/showcase.types";

export default function GroupRoundsSummaryCards({
  maxMembers,
  contributionAmount,
  poolTotal,
  hasStarted,
  activeBeneficiaryName,
  currentTurn,
  isCycleDone,
  isRoundReceived,
  isRoundDisbursed,
  isRoundAllPaid,
  verifiedPaymentsCount,
}: GroupRoundsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 divide-y divide-neutral-border/80 rounded-sm border border-neutral-border/80 bg-surface-sunken/45 sm:grid-cols-3 sm:divide-x sm:divide-y-0 md:grid-cols-1 md:divide-x-0 md:divide-y lg:grid-cols-3 lg:divide-x lg:divide-y-0">
      <div className="flex min-w-0 flex-col justify-between gap-1.5 p-4">
        <span className="text-xs font-medium text-neutral-subtext">
          Pool Per Round
        </span>
        <p className="siklo-metric truncate text-lg text-foreground">
          <span className="siklo-currency text-neutral-subtext">₱</span>
          {poolTotal.toLocaleString()}
        </p>
        <span className="text-xs text-neutral-subtext siklo-tabular">
          ₱{contributionAmount.toLocaleString()} × {maxMembers} members
        </span>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-1.5 p-4">
        <span className="text-xs font-medium text-neutral-subtext">
          Current Recipient
        </span>
        <p className="truncate text-base font-bold leading-snug tracking-tight text-foreground">
          {hasStarted ? activeBeneficiaryName : "Pending Start"}
        </p>
        <span className="text-xs text-neutral-subtext siklo-tabular">
          {hasStarted ? `Turn #${currentTurn}` : "Awaiting organizer"}
        </span>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-1.5 p-4">
        <span className="text-xs font-medium text-neutral-subtext">
          Payout Stage
        </span>
        <div>
          {isCycleDone ? (
            <span className="text-sm font-bold text-success">Completed</span>
          ) : isRoundReceived ? (
            <span className="text-sm font-bold text-success">
              Confirmed Received
            </span>
          ) : isRoundDisbursed ? (
            <span className="text-sm font-bold text-winner-payout">
              Payout Disbursed
            </span>
          ) : isRoundAllPaid ? (
            <span className="text-sm font-bold text-success">
              Ready to Release
            </span>
          ) : hasStarted ? (
            <span className="text-sm font-bold text-warning">
              Collecting Contributions
            </span>
          ) : (
            <span className="text-sm font-bold text-neutral-subtext">
              Not Started
            </span>
          )}
        </div>
        <span className="text-xs text-neutral-subtext siklo-tabular">
          {hasStarted
            ? `${verifiedPaymentsCount} / ${maxMembers} paid`
            : "0 contributions yet"}
        </span>
      </div>
    </div>
  );
}
