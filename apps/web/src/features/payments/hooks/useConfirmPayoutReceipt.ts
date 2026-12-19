"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmPayoutReceiptDTO } from "@siklo/shared-schemas";
import { confirmPayoutReceipt } from "../api/confirmPayoutReceipt";
import { invalidatePaymentQueries } from "../utils/invalidatePaymentQueries";

export function useConfirmPayoutReceipt(groupId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (dto: ConfirmPayoutReceiptDTO) => confirmPayoutReceipt(dto),
    onSuccess: async () => {
      await invalidatePaymentQueries(queryClient, { groupId });
      toast.success("Payout receipt confirmed successfully!");
    },
  });

  return {
    confirmReceipt: mutation.mutateAsync,
    isConfirmingReceipt: mutation.isPending,
  };
}
