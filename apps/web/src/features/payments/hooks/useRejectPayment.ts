"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { rejectPayment } from "../api/rejectPayment";
import type { RejectPaymentDTO } from "@siklo/shared-schemas";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { invalidatePaymentQueries } from "../utils/invalidatePaymentQueries";

interface RejectPaymentVariables {
  paymentId: string;
  data: RejectPaymentDTO;
}

export function useRejectPayment() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ paymentId, data }: RejectPaymentVariables) =>
      rejectPayment(paymentId, data),
    onSuccess: async () => {
      toast.success("Payment marked as rejected.");
      await invalidatePaymentQueries(queryClient, {
        includePendingPayments: true,
      });
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Failed to reject payment"));
    },
  });

  return {
    reject: mutation.mutateAsync,
    isRejecting: mutation.isPending,
  };
}

export default useRejectPayment;
