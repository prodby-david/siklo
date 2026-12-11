import { Calendar, CheckCircle2, HandCoins, Award } from "lucide-react";
import type { TurnDetailHeaderProps } from "@/features/groups/types/showcase.types";

export default function TurnDetailHeader({
  selectedTurn,
  hasStarted,
  isSelectedTurnReceived,
  isSelectedTurnDisbursed,
  isCurrentBeneficiary,
  currentCycle,
}: TurnDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-border/80 pb-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-sm px-2.5 py-1 text-xs font-bold siklo-tabular ${
            hasStarted && isCurrentBeneficiary
              ? "bg-brand-accent-soft text-brand-accent"
              : "bg-surface-sunken text-foreground"
          }`}
        >
          Turn #{selectedTurn}
        </span>
        {hasStarted && isSelectedTurnReceived && (
          <span className="flex items-center gap-1 rounded-sm bg-success-bg/80 px-2.5 py-0.5 text-[11px] font-semibold text-success">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Received
          </span>
        )}
        {hasStarted && isSelectedTurnDisbursed && !isSelectedTurnReceived && (
          <span className="flex items-center gap-1 rounded-sm bg-winner-payout-bg/80 px-2.5 py-0.5 text-[11px] font-semibold text-winner-payout">
            <HandCoins className="h-3.5 w-3.5 text-winner-payout" /> Disbursed
          </span>
        )}
        {hasStarted && isCurrentBeneficiary && (
          <span className="flex items-center gap-1 rounded-sm bg-brand-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-accent">
            <Award className="h-3.5 w-3.5 text-brand-accent" /> Receiving Now
          </span>
        )}
      </div>
      <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-subtext siklo-tabular">
        <Calendar className="h-3.5 w-3.5 text-neutral-subtext" /> Cycle {currentCycle}
      </span>
    </div>
  );
}
