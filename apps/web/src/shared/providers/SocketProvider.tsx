"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";
import { url } from "@/shared/config/url";

interface SocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  isConnected: false,
  reconnect: () => {},
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket] = useState<Socket | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return io(url.websocket, {
      withCredentials: true,
      transports: ["websocket"],
      autoConnect: false,
    });
  });

  const [isConnected, setIsConnected] = useState(false);

  const reconnect = useCallback(() => {
    if (!socket) {
      return;
    }
    socket.disconnect();
    socket.connect();
  }, [socket]);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleConnectError = (error: Error) => {
      if (error.message === "Unauthorized") {
        socket.disconnect();
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [socket]);

  const value = useMemo(
    () => ({
      socket,
      isConnected,
      reconnect,
    }),
    [socket, isConnected, reconnect],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket(): SocketContextValue {
  return useContext(SocketContext);
}
