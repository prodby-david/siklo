import formatDate from "@/shared/utils/formatDate";
import type { GroupInfoRulesSectionProps } from "../../../types/group.types";

export default function GroupInfoRulesSection({
  startDate,
  endDate,
  totalDays,
  billingLabel,
  sequenceLabel,
  gracePeriodDays = 0,
  latePenaltyAmount = 0,
}: GroupInfoRulesSectionProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-neutral-subtext">Start Date</span>
        <span className="font-semibold text-foreground">
          {startDate ? formatDate(startDate) : "Pending"}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-neutral-subtext">Est. End Date</span>
        <span className="font-semibold text-foreground">
          {endDate ? formatDate(endDate) : "Pending"}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-neutral-subtext">Duration</span>
        <span className="font-semibold text-foreground siklo-tabular">
          {totalDays > 0 ? `${totalDays} Days` : "Calculating..."}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-neutral-subtext">Billing Cycle</span>
        <span className="font-semibold text-foreground">{billingLabel}</span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-neutral-subtext">Payout Order</span>
        <span className="font-semibold text-foreground">{sequenceLabel}</span>
      </div>

      <div className="space-y-2 border-t border-neutral-border/60 pt-2.5">
        <div className="flex items-center justify-between">
          <span className="text-neutral-subtext">Grace Period</span>
          <span className="font-semibold text-foreground siklo-tabular">
            {gracePeriodDays && gracePeriodDays > 0
              ? `${gracePeriodDays} Day(s)`
              : "None"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-neutral-subtext">Daily Late Penalty</span>
          <span
            className={`font-semibold siklo-tabular ${
              latePenaltyAmount && latePenaltyAmount > 0
                ? "text-warning"
                : "text-foreground"
            }`}
          >
            {latePenaltyAmount && latePenaltyAmount > 0
              ? `${latePenaltyAmount}% / day`
              : "None"}
          </span>
        </div>
      </div>
    </>
  );
}
