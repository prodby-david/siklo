"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { submitPayment } from "../api/submitPayment";
import type { SubmitPaymentDTO } from "@siklo/shared-schemas";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { invalidatePaymentQueries } from "../utils/invalidatePaymentQueries";

export function useSubmitPayment() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (dto: SubmitPaymentDTO) => submitPayment(dto),
    onSuccess: async () => {
      toast.success("Payment submitted successfully!");
      await invalidatePaymentQueries(queryClient, {
        includePendingPayments: true,
      });
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Failed to submit payment"));
    },
  });

  return {
    submit: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
  };
}

export default useSubmitPayment;
