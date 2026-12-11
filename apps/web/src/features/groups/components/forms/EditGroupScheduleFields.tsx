import { BILLING_CYCLE_LABELS } from "@siklo/shared-schemas";
import type { BillingCycle } from "@siklo/shared-schemas";
import type { EditGroupScheduleFieldsProps } from "../../types/edit-group.types";
import PayoutSequenceSelector from "./PayoutSequenceSelector";

export default function EditGroupScheduleFields({
  billingCycle,
  payoutSequence,
  isSubmitting,
  onBillingCycleChange,
  onPayoutSequenceChange,
}: EditGroupScheduleFieldsProps) {
  return (
    <>
      <PayoutSequenceSelector
        selectedSequence={payoutSequence}
        isPending={isSubmitting}
        onSelectSequence={onPayoutSequenceChange}
      />

      <div className="space-y-2">
        <label className="text-xs font-bold text-foreground">
          Billing Cycle
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Object.entries(BILLING_CYCLE_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              disabled={isSubmitting}
              onClick={() => onBillingCycleChange(key as BillingCycle)}
              className={`cursor-pointer rounded-sm border p-2.5 text-center text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                billingCycle === key
                  ? "border-brand-accent bg-brand-accent text-brand-accent-foreground"
                  : "border-neutral-border bg-card text-neutral-subtext hover:border-brand-accent/50 hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
