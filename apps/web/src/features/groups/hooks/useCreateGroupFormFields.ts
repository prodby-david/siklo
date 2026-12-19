import type { Control, FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import type { CreateGroupDTO } from "@siklo/shared-schemas";
import type { CreateGroupFormFieldsProps } from "../types/create-group-field.types";

export default function useCreateGroupFormFields(
  props: CreateGroupFormFieldsProps,
) {
  const register = props.register as UseFormRegister<CreateGroupDTO>;
  const errors = props.errors as FieldErrors<CreateGroupDTO>;
  const setValue = props.setValue as UseFormSetValue<CreateGroupDTO>;
  const watch = props.watch as UseFormWatch<CreateGroupDTO>;
  const control = props.control as Control<CreateGroupDTO>;
  const isPending = props.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void props.onSubmit(e);
  };

  const selectedBillingCycle =
    props.selectedBillingCycle || watch("billingCycle") || "DAILY";

  const handleBillingCycleSelect = (val: string) => {
    setValue("billingCycle", val as CreateGroupDTO["billingCycle"], {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const selectedPayoutSequence =
    props.payoutSequence || watch("payoutSequence") || "MANUAL";

  const handlePayoutSequenceSelect = (val: string) => {
    setValue("payoutSequence", val as CreateGroupDTO["payoutSequence"], {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  return {
    register,
    errors,
    setValue,
    watch,
    control,
    isPending,
    handleSubmit,
    selectedBillingCycle,
    handleBillingCycleSelect,
    selectedPayoutSequence,
    handlePayoutSequenceSelect,
  };
}
