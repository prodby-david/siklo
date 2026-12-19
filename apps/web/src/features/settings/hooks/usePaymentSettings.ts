"use client";

import { useState, FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  paymentAccountDetailsSchema,
  type PaymentAccountDetailsDTO,
} from "@siklo/shared-schemas";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { updatePaymentSettings } from "../api/updatePaymentSettings";

export function usePaymentSettings() {
  const queryClient = useQueryClient();
  const { data: user, isLoading: isUserLoading } = useGetCurrentName();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customData, setCustomData] = useState<
    Partial<PaymentAccountDetailsDTO>
  >({});

  const userAccounts = user?.paymentAccounts as
    | PaymentAccountDetailsDTO
    | undefined;

  const formData: PaymentAccountDetailsDTO = {
    gcashName: customData.gcashName ?? userAccounts?.gcashName ?? "",
    gcashNumber: customData.gcashNumber ?? userAccounts?.gcashNumber ?? "",
    mayaName: customData.mayaName ?? userAccounts?.mayaName ?? "",
    mayaNumber: customData.mayaNumber ?? userAccounts?.mayaNumber ?? "",
    bankName: customData.bankName ?? userAccounts?.bankName ?? "",
    bankAccountNumber:
      customData.bankAccountNumber ?? userAccounts?.bankAccountNumber ?? "",
  };

  const handleChange = (
    field: keyof PaymentAccountDetailsDTO,
    value: string,
  ) => {
    let sanitizedValue = value;
    if (field === "gcashNumber" || field === "mayaNumber") {
      sanitizedValue = value.replace(/\D/g, "").slice(0, 11);
    } else if (field === "bankAccountNumber") {
      sanitizedValue = value.replace(/\D/g, "").slice(0, 15);
    }

    setCustomData((prev) => ({
      ...prev,
      [field]: sanitizedValue,
    }));
  };

  const handleSubmit = async (e: FormEvent, onSuccess?: () => void) => {
    e.preventDefault();

    const parsed = paymentAccountDetailsSchema.safeParse(formData);
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ||
          "Please check your payment account details.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await updatePaymentSettings(parsed.data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["current-name"] }),
        queryClient.invalidateQueries({ queryKey: ["groups"] }),
      ]);
      setCustomData({});
      toast.success("Payment accounts updated successfully");
      onSuccess?.();
    } catch (error: unknown) {
      toast.error(
        getApiErrorMessage(error, "Failed to update payment accounts"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    user,
    formData,
    userAccounts,
    handleChange,
    handleSubmit,
    isSubmitting,
    isUserLoading,
  };
}
