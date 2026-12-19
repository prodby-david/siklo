"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { verifyPayment } from "../api/verifyPayment";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { invalidatePaymentQueries } from "../utils/invalidatePaymentQueries";

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (paymentId: string) => verifyPayment(paymentId),
    onSuccess: async () => {
      toast.success("Payment verified and approved!");
      await invalidatePaymentQueries(queryClient, {
        includePendingPayments: true,
      });
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Failed to verify payment"));
    },
  });

  return {
    verify: mutation.mutateAsync,
    isVerifying: mutation.isPending,
  };
}

export default useVerifyPayment;
