import type { EditGroupScheduleFieldsProps } from "../../types/edit-group.types";
import BillingCycleSelector from "./BillingCycleSelector";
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

      <BillingCycleSelector
        selectedBillingCycle={billingCycle}
        disabled={isSubmitting}
        cardVariant="card"
        onSelectBillingCycle={onBillingCycleChange}
      />
    </>
  );
}
