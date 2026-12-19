"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { invalidatePaymentQueries } from "@/features/payments/utils/invalidatePaymentQueries";
import { useSocket } from "@/shared/providers/SocketProvider";

export default function useGroupSocket(groupId: string) {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();
  const hasConnectedOnceRef = useRef(false);

  useEffect(() => {
    if (!socket || !groupId) return;

    const refreshGroup = () => {
      void invalidatePaymentQueries(queryClient, {
        groupId,
        includePendingPayments: true,
      });
    };

    const handleConnect = () => {
      socket.emit("join-group", groupId);
      if (hasConnectedOnceRef.current) {
        refreshGroup();
      }
      hasConnectedOnceRef.current = true;
    };

    socket.on("connect", handleConnect);
    socket.on("activity.created", refreshGroup);

    if (socket.connected) {
      socket.emit("join-group", groupId);
      hasConnectedOnceRef.current = true;
    }

    return () => {
      hasConnectedOnceRef.current = false;
      socket.off("connect", handleConnect);
      socket.off("activity.created", refreshGroup);
      if (socket.connected) {
        socket.emit("leave-group", groupId);
      }
    };
  }, [socket, groupId, queryClient]);

  return { isConnected: Boolean(groupId) && isConnected };
}
