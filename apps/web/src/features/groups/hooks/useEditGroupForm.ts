"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { toast } from "sonner";
import {
  hasPaymentAccountForMethod,
  updateGroupSchema,
  type BillingCycle,
  type PaymentAccountDetailsDTO,
  type PayoutSequence,
} from "@siklo/shared-schemas";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { updateGroup } from "../api/updateGroup";
import { ACTIVITY_QUERY_KEY } from "../constants/activity.constants";
import buildOrganizerPaymentDetails from "../utils/buildOrganizerPaymentDetails";
import type {
  EditGroupFormField,
  EditGroupFormValues,
} from "../types/edit-group.types";
import type {
  EditGroupModalProps,
  PaymentMethodKey,
} from "../types/group.types";

const DEFAULT_PAYMENT_METHODS: PaymentMethodKey[] = ["CASH"];

type UseEditGroupFormOptions = Pick<
  EditGroupModalProps,
  "groupId" | "initialData" | "onClose"
>;

export default function useEditGroupForm({
  groupId,
  initialData,
  onClose,
}: UseEditGroupFormOptions) {
  const queryClient = useQueryClient();
  const { data: user } = useGetCurrentName();
  const organizerAccounts = user?.paymentAccounts as
    | PaymentAccountDetailsDTO
    | undefined;
  const [values, setValues] = useState<EditGroupFormValues>({
    name: initialData.name || "",
    description: initialData.description || "",
    contributionAmount: initialData.contributionAmount || 1000,
    maxMembers: initialData.maxMembers || 6,
    gracePeriodDays: initialData.gracePeriodDays ?? 0,
    latePenaltyAmount: initialData.latePenaltyAmount ?? 0,
    allowedPaymentMethods:
      (initialData.allowedPaymentMethods as PaymentMethodKey[]) ||
      DEFAULT_PAYMENT_METHODS,
    paymentDetails: initialData.paymentDetails || "",
    billingCycle: (initialData.billingCycle as BillingCycle) || "MONTHLY",
    payoutSequence:
      (initialData.payoutSequence as PayoutSequence) || "MANUAL",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const setValue = <Field extends EditGroupFormField>(
    field: Field,
    value: EditGroupFormValues[Field],
  ) => {
    setValues((currentValues) => ({ ...currentValues, [field]: value }));
  };

  const togglePaymentMethod = (method: PaymentMethodKey) => {
    const isSelected = values.allowedPaymentMethods.includes(method);
    if (isSelected && values.allowedPaymentMethods.length === 1) return;
    if (!isSelected && !hasPaymentAccountForMethod(organizerAccounts, method)) {
      return;
    }

    const nextMethods = isSelected
      ? values.allowedPaymentMethods.filter(
          (selectedMethod) => selectedMethod !== method,
        )
      : [...values.allowedPaymentMethods, method];

    setValues((currentValues) => ({
      ...currentValues,
      allowedPaymentMethods: nextMethods,
      paymentDetails: buildOrganizerPaymentDetails(
        nextMethods,
        organizerAccounts,
      ),
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      contributionAmount: values.contributionAmount,
      maxMembers: values.maxMembers,
      gracePeriodDays: values.gracePeriodDays,
      latePenaltyAmount: values.latePenaltyAmount,
      allowedPaymentMethods: values.allowedPaymentMethods,
      paymentDetails: values.paymentDetails.trim(),
      billingCycle: values.billingCycle,
      payoutSequence: values.payoutSequence,
    };

    const parsed = updateGroupSchema.safeParse(payload);
    if (!parsed.success) {
      const validationMessage =
        parsed.error.issues[0]?.message || "Please check your group settings.";
      setErrorMessage(validationMessage);
      toast.error(validationMessage);
      return;
    }

    setIsSubmitting(true);

    try {
      await updateGroup(groupId, parsed.data);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
        queryClient.invalidateQueries({
          queryKey: [ACTIVITY_QUERY_KEY, groupId],
        }),
        queryClient.invalidateQueries({ queryKey: ["nearest-due"] }),
      ]);
      toast.success("Group settings updated successfully!");
      onClose();
    } catch (error: unknown) {
      const message = getApiErrorMessage(
        error,
        "Failed to update group settings. Please try again.",
      );
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    organizerAccounts,
    setValue,
    togglePaymentMethod,
    handleSubmit,
    isSubmitting,
    errorMessage,
  };
}
