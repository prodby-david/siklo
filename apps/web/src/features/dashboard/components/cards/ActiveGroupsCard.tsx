import Link from "next/link";
import { Clock, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { OdometerNumber } from "@/shared/components/overdrive";
import { ActiveGroupsCardProps } from "../../types/dashboard.types";

export default function ActiveGroupsCard({
  count,
  nextContributionAmount = 0,
  groupName,
  groupId,
  nearestDueDate,
  paymentStatus = "UPCOMING",
  daysOverdue = 0,
}: ActiveGroupsCardProps) {
  const hasContribution = nextContributionAmount > 0 && paymentStatus !== "PAID";
  const targetHref = groupId ? `/group/${groupId}` : "/group";

  const formattedDueDate = nearestDueDate
    ? new Date(nearestDueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  const isDelayed = paymentStatus === "DELAYED";
  const isPending = paymentStatus === "PENDING";
  const isPaid = paymentStatus === "PAID" || !hasContribution;

  const containerTone = isDelayed
    ? "border-warning/45 bg-warning-bg/70 dark:bg-warning-bg/85"
    : hasContribution && !isPaid
      ? "border-neutral-border-strong/70 bg-card"
      : "border-neutral-border bg-card";

  return (
    <div
      className={`h-full p-5 sm:p-6 border rounded-sm w-full transition-colors duration-150 flex flex-col justify-between gap-4 ${containerTone}`}
    >
      <div className="flex flex-col gap-1 items-start min-w-0">
        <span className="siklo-label text-neutral-subtext">
          Next Contribution Due
        </span>
        <p
          className={`text-2xl sm:text-3xl mt-1 siklo-metric max-w-full overflow-hidden ${
            isDelayed
              ? "text-warning"
              : isPaid
                ? "text-success"
                : "text-foreground"
          }`}
        >
          {hasContribution ? (
            <OdometerNumber
              value={nextContributionAmount}
              prefix="₱"
              prefixClassName="opacity-80"
              minimumFractionDigits={2}
              maximumFractionDigits={2}
            />
          ) : (
            "All Settled"
          )}
        </p>

        {isDelayed ? (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-sm border border-warning/35 bg-card/85 px-2.5 py-1 text-xs font-semibold text-warning max-w-full siklo-tabular">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {groupName ? `${groupName} / ` : ""}Delayed ({daysOverdue}d overdue)
            </span>
          </div>
        ) : isPending ? (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-sm bg-warning-bg/75 px-2.5 py-1 text-xs font-medium text-warning max-w-full">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {groupName ? `${groupName} / ` : ""}Verification pending
            </span>
          </div>
        ) : isPaid ? (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-sm bg-success-bg/75 px-2.5 py-1 text-xs font-medium text-success max-w-full">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {count > 0 ? "Paid & clear" : "No active circles"}
            </span>
          </div>
        ) : (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-sm bg-surface-sunken px-2.5 py-1 text-xs font-medium text-foreground max-w-full siklo-tabular">
            <Clock className="w-3.5 h-3.5 shrink-0 text-brand-accent" />
            <span className="truncate">
              {groupName ? `${groupName}` : "Due soon"}
              {formattedDueDate ? ` / Due ${formattedDueDate}` : ""}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3.5 border-t border-neutral-border/75 min-h-[44px] flex items-center justify-between">
        {hasContribution && !isPaid ? (
          <Link
            href={targetHref}
            className={`min-h-[40px] inline-flex items-center justify-center gap-2 w-full px-4 rounded-sm text-xs font-semibold transition-colors group cursor-pointer ${
              isDelayed
                ? "bg-brand-primary text-primary-foreground hover:opacity-90 dark:bg-warning dark:text-primary-foreground"
                : "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent-hover shadow-accent"
            }`}
          >
            <span>{isDelayed ? "Pay Overdue Contribution" : "Pay Contribution Now"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ) : (
          <Link
            href={targetHref}
            className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-brand-accent hover:text-brand-accent-hover transition-colors cursor-pointer group"
          >
            <span>{count > 0 ? "View Turn Details" : "Browse Circles"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </div>
  );
}
