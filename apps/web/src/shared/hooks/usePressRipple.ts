"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { PressRippleItem } from "@/shared/types/feedback.types";

const MAX_ACTIVE_RIPPLES = 2;
const RIPPLE_CLEANUP_MS = 450;

export function usePressRipple() {
  const [ripples, setRipples] = useState<PressRippleItem[]>([]);
  const nextIdRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const removeRipple = useCallback((id: number) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setRipples((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const triggerRipple = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (typeof window === "undefined") {
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      if (event.button !== 0 && event.pointerType === "mouse") {
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const dx = Math.max(x, rect.width - x);
      const dy = Math.max(y, rect.height - y);
      const size = Math.ceil(Math.hypot(dx, dy) * 2);

      const id = ++nextIdRef.current;

      setRipples((prev) => [...prev.slice(-(MAX_ACTIVE_RIPPLES - 1)), { id, x, y, size }]);

      const timer = setTimeout(() => {
        removeRipple(id);
      }, RIPPLE_CLEANUP_MS);
      timersRef.current.set(id, timer);
    },
    [removeRipple],
  );

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  return { ripples, triggerRipple, removeRipple };
}
