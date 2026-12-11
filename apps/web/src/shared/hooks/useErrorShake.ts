"use client";

import { useEffect, useRef, useState } from "react";

const SHAKE_DURATION_MS = 340;

export function useErrorShake(
  hasError: boolean,
  errorMessage?: string,
): boolean {
  const [isShaking, setIsShaking] = useState(false);
  const prevStateRef = useRef<{ hasError: boolean; message?: string }>({
    hasError: false,
    message: undefined,
  });

  useEffect(() => {
    const prev = prevStateRef.current;
    const shouldTrigger =
      hasError && (!prev.hasError || prev.message !== errorMessage);

    prevStateRef.current = { hasError, message: errorMessage };

    if (!shouldTrigger) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const frame = requestAnimationFrame(() => setIsShaking(true));
    const timer = setTimeout(() => setIsShaking(false), SHAKE_DURATION_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [hasError, errorMessage]);

  return isShaking;
}
