import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OdometerNumber } from "@/shared/components/overdrive";
import { TotalSavingsCardProps } from "../../types/dashboard.types";

export default function TotalSavingsCard({
  totalPayoutPool,
  perTurnContribution = 0,
  primaryBillingCycle = "",
  activeGroupsCount = 1,
}: TotalSavingsCardProps) {
  const cycleLabel = primaryBillingCycle
    ? `${primaryBillingCycle.toLowerCase()} contribution`
    : activeGroupsCount > 1
    ? `/ turn across ${activeGroupsCount} groups`
    : "/ turn";

  return (
    <div className="h-full p-5 sm:p-6 border border-neutral-border rounded-sm w-full bg-card flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-1 items-start min-w-0">
        <span className="siklo-label text-neutral-subtext">
          Total Payout Pool
        </span>
        <p className="text-2xl text-foreground mt-1 siklo-metric max-w-full overflow-hidden">
          <OdometerNumber
            value={totalPayoutPool}
            prefix="₱"
            prefixClassName="text-neutral-subtext"
            minimumFractionDigits={2}
            maximumFractionDigits={2}
          />
        </p>
        <p className="mt-2.5 text-neutral-subtext text-xs font-medium truncate max-w-full siklo-metric">
          ₱{perTurnContribution.toLocaleString(undefined, { minimumFractionDigits: 2 })} {cycleLabel}
        </p>
      </div>

      <div className="pt-3.5 border-t border-neutral-border/75 min-h-[44px] flex items-center justify-between">
        <Link
          href="/group"
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-subtext hover:text-brand-accent transition-colors cursor-pointer group"
        >
          <span>All Savings Groups</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
