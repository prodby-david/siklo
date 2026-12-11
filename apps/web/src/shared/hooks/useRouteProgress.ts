"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ROUTE_PROGRESS_CAP,
  ROUTE_PROGRESS_CAP_MS,
  ROUTE_PROGRESS_FAILSAFE_MS,
  ROUTE_PROGRESS_INITIAL,
  ROUTE_PROGRESS_MID,
  ROUTE_PROGRESS_MID_MS,
  ROUTE_PROGRESS_RESET_MS,
} from "@/shared/constants/navigation-motion.constants";

type RouteProgressPhase = "idle" | "loading" | "finishing";

interface RouteProgressState {
  phase: RouteProgressPhase;
  progress: number;
}

export function useRouteProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<RouteProgressState>({
    phase: "idle",
    progress: 0,
  });
  const activeStartPathRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current = [];
  };

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname) return;

      clearTimers();
      activeStartPathRef.current = window.location.pathname;
      setState({ phase: "loading", progress: ROUTE_PROGRESS_INITIAL });

      const midTimer = window.setTimeout(() => {
        setState((prev) =>
          prev.phase === "loading"
            ? { phase: "loading", progress: ROUTE_PROGRESS_MID }
            : prev,
        );
      }, ROUTE_PROGRESS_MID_MS);

      const capTimer = window.setTimeout(() => {
        setState((prev) =>
          prev.phase === "loading"
            ? { phase: "loading", progress: ROUTE_PROGRESS_CAP }
            : prev,
        );
      }, ROUTE_PROGRESS_CAP_MS);

      const failsafeTimer = window.setTimeout(() => {
        activeStartPathRef.current = null;
        setState({ phase: "idle", progress: 0 });
      }, ROUTE_PROGRESS_FAILSAFE_MS);

      timersRef.current.push(midTimer, capTimer, failsafeTimer);
    };

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (
      activeStartPathRef.current === null ||
      activeStartPathRef.current === pathname
    ) {
      return;
    }

    clearTimers();
    activeStartPathRef.current = null;

    const completeTimer = window.setTimeout(() => {
      setState({ phase: "finishing", progress: 1 });

      const resetTimer = window.setTimeout(() => {
        setState({ phase: "idle", progress: 0 });
      }, ROUTE_PROGRESS_RESET_MS);

      timersRef.current.push(resetTimer);
    }, 0);

    timersRef.current.push(completeTimer);
  }, [pathname]);

  return {
    isVisible: state.phase !== "idle",
    progress: state.progress,
  };
}
