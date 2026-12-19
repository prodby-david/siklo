import type { CreateGroupScheduleFieldsProps } from "../../types/create-group-field.types";
import BillingCycleSelector from "./BillingCycleSelector";
import PayoutSequenceSelector from "./PayoutSequenceSelector";

export default function CreateGroupScheduleFields({
  register,
  errors,
  selectedPayoutSequence,
  selectedBillingCycle,
  isPending,
  onSelectPayoutSequence,
  onSelectBillingCycle,
}: CreateGroupScheduleFieldsProps) {
  return (
    <>
      <PayoutSequenceSelector
        selectedSequence={selectedPayoutSequence}
        isPending={isPending}
        onSelectSequence={onSelectPayoutSequence}
      />
      <input type="hidden" {...register("payoutSequence")} />
      {errors.payoutSequence && (
        <p className="mt-0.5 text-[10px] font-medium text-danger">
          {errors.payoutSequence.message}
        </p>
      )}

      <div>
        <BillingCycleSelector
          selectedBillingCycle={selectedBillingCycle}
          disabled={isPending}
          cardVariant="background"
          onSelectBillingCycle={onSelectBillingCycle}
        />
        <input type="hidden" {...register("billingCycle")} />
        {errors.billingCycle && (
          <p className="mt-0.5 text-[10px] font-medium text-danger">
            {errors.billingCycle.message}
          </p>
        )}
      </div>
    </>
  );
}
