"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DisbursePayoutDTO } from "@siklo/shared-schemas";
import { disbursePayout } from "../api/disbursePayout";
import { invalidatePaymentQueries } from "../utils/invalidatePaymentQueries";

export function useDisbursePayout(groupId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (dto: DisbursePayoutDTO) => disbursePayout(dto),
    onSuccess: async () => {
      await invalidatePaymentQueries(queryClient, { groupId });
      toast.success("Payout marked as disbursed successfully!");
    },
  });

  return {
    disburse: mutation.mutateAsync,
    isDisbursing: mutation.isPending,
  };
}
