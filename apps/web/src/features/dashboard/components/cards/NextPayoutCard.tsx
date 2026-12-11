import Link from "next/link";
import { Calendar, Banknote, ArrowRight } from "lucide-react";
import formatDate from "@/shared/utils/formatDate";
import { OdometerNumber, OpticalSurface } from "@/shared/components/overdrive";
import { NextPayoutCardProps } from "../../types/dashboard.types";

export default function NextPayoutCard({
  expectedAmount,
  expectedDate,
  groupName,
  groupId,
}: NextPayoutCardProps) {
  const targetHref = groupId ? `/group/${groupId}` : "/group";
  const formattedDate = expectedDate ? formatDate(expectedDate) : null;

  return (
    <OpticalSurface
      tone="anchor"
      spotlightSize={440}
      className="h-full p-6 rounded-sm w-full siklo-surface-anchor border border-surface-inverse-border flex flex-col justify-between gap-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5 items-start min-w-0 flex-1">
          <span className="siklo-label text-surface-inverse-muted">
            Next Expected Payout
          </span>
          <p className="text-3xl sm:text-[2.125rem] siklo-metric text-surface-inverse-foreground mt-1 max-w-full overflow-hidden">
            <OdometerNumber
              value={expectedAmount}
              prefix="₱"
              prefixClassName="text-teal-400"
              minimumFractionDigits={2}
              maximumFractionDigits={2}
            />
          </p>
          <div className="flex items-center gap-1.5 mt-2.5 bg-surface-inverse-foreground/10 border border-surface-inverse-border text-surface-inverse-foreground px-3 py-1.5 rounded-sm text-xs font-medium tracking-[0.01em] max-w-full">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-teal-400" />
            <span className="truncate">
              {expectedAmount > 0
                ? `${formattedDate || "Starting Soon"}${groupName ? ` / ${groupName}` : ""}`
                : "No Upcoming Payouts"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center w-10 h-10 bg-surface-inverse-foreground/10 border border-surface-inverse-border text-teal-400 rounded-sm shrink-0">
          <Banknote className="w-5 h-5" />
        </div>
      </div>

      <div className="pt-3.5 border-t border-surface-inverse-border min-h-[44px] flex items-center justify-between">
        <Link
          href={targetHref}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.01em] text-teal-400 hover:text-surface-inverse-foreground transition-colors cursor-pointer group"
        >
          <span>View Payout Schedule</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </OpticalSurface>
  );
}
