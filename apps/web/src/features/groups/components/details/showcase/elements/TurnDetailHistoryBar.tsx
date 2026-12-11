import { Receipt } from "lucide-react";
import type { TurnDetailHistoryBarProps } from "@/features/groups/types/showcase.types";

export default function TurnDetailHistoryBar({
  paymentCount,
  onOpenHistory,
}: TurnDetailHistoryBarProps) {
  return (
    <div className="flex items-center justify-between border-t border-neutral-border/80 pt-3.5">
      <div className="flex items-center gap-2">
        <Receipt className="h-4 w-4 text-neutral-subtext" />
        <span className="text-xs font-semibold text-foreground">
          Payment History
        </span>
      </div>
      <button
        type="button"
        onClick={onOpenHistory}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-neutral-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground siklo-tabular transition-colors hover:border-brand-accent hover:text-brand-accent active:scale-98"
      >
        <span>View Records ({paymentCount})</span>
      </button>
    </div>
  );
}
