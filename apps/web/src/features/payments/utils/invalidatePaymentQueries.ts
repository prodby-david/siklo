import type { QueryClient } from "@tanstack/react-query";
import { ACTIVITY_QUERY_KEY } from "@/features/groups/constants/activity.constants";
import { PAYMENT_QUERY_KEYS } from "../constants/payment.constants";

interface InvalidatePaymentQueriesOptions {
  groupId?: string;
  includePendingPayments?: boolean;
  includeNotifications?: boolean;
  includePendingInvites?: boolean;
}

export async function invalidatePaymentQueries(
  queryClient: QueryClient,
  options: InvalidatePaymentQueriesOptions = {},
): Promise<void> {
  const invalidations: Array<Promise<void>> = [
    queryClient.invalidateQueries({ queryKey: ["groups"] }),
    queryClient.invalidateQueries({ queryKey: ["nearest-due"] }),
    queryClient.invalidateQueries({
      queryKey: options.groupId
        ? [ACTIVITY_QUERY_KEY, options.groupId]
        : [ACTIVITY_QUERY_KEY],
    }),
  ];

  if (options.includePendingPayments) {
    invalidations.push(
      queryClient.invalidateQueries({
        queryKey: [PAYMENT_QUERY_KEYS.PENDING_PAYMENTS],
      }),
    );
  }

  if (options.includeNotifications) {
    invalidations.push(
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    );
  }

  if (options.includePendingInvites) {
    invalidations.push(
      queryClient.invalidateQueries({ queryKey: ["pending-invites"] }),
    );
  }

  await Promise.all(invalidations);
}
