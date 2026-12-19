"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { NotificationDTO } from "@siklo/shared-schemas";
import { invalidatePaymentQueries } from "@/features/payments/utils/invalidatePaymentQueries";
import { useSocket } from "@/shared/providers/SocketProvider";

export function useNotificationSocket() {
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const hasConnectedOnceRef = useRef(false);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleConnect = () => {
      if (!hasConnectedOnceRef.current) {
        hasConnectedOnceRef.current = true;
        return;
      }

      void invalidatePaymentQueries(queryClient, {
        includePendingPayments: true,
        includeNotifications: true,
        includePendingInvites: true,
      });
    };

    const handleNotificationCreated = (newNotification: NotificationDTO) => {
      queryClient.setQueryData<NotificationDTO[]>(
        ["notifications"],
        (old = []) => {
          const filtered = old.filter(
            (item) => item.id !== newNotification.id,
          );
          return [newNotification, ...filtered];
        },
      );

      void invalidatePaymentQueries(queryClient, {
        groupId: newNotification.groupId ?? undefined,
        includePendingPayments: true,
        includeNotifications: true,
        includePendingInvites: true,
      });
    };

    if (socket.connected) {
      hasConnectedOnceRef.current = true;
    }

    socket.on("connect", handleConnect);
    socket.on("notification.created", handleNotificationCreated);

    return () => {
      hasConnectedOnceRef.current = false;
      socket.off("connect", handleConnect);
      socket.off("notification.created", handleNotificationCreated);
    };
  }, [socket, queryClient]);
}
