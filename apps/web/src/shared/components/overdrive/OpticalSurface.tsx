"use client";

import {
  useCallback,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import type { OpticalSurfaceProps, OpticalSurfaceTone } from "./overdrive.types";

const SPOTLIGHT_GRADIENTS: Record<OpticalSurfaceTone, string> = {
  anchor:
    "radial-gradient(var(--optical-size, 420px) circle at var(--mx, 50%) var(--my, 0%), var(--optical-anchor-sheen, rgba(45, 212, 191, 0.13)), rgba(248, 250, 252, 0.04) 38%, transparent 72%)",
  surface:
    "radial-gradient(var(--optical-size, 380px) circle at var(--mx, 50%) var(--my, 0%), var(--optical-surface-sheen, rgba(11, 122, 112, 0.07)), transparent 68%)",
  gold:
    "radial-gradient(var(--optical-size, 380px) circle at var(--mx, 50%) var(--my, 0%), rgba(245, 158, 11, 0.13), transparent 70%)",
};

const BORDER_GRADIENTS: Record<OpticalSurfaceTone, string> = {
  anchor:
    "radial-gradient(280px circle at var(--mx, 50%) var(--my, 0%), var(--optical-anchor-rim, rgba(94, 234, 212, 0.48)), rgba(248, 250, 252, 0.14) 44%, transparent 74%)",
  surface:
    "radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), var(--optical-surface-rim, rgba(11, 122, 112, 0.36)), transparent 72%)",
  gold:
    "radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgba(251, 191, 36, 0.48), transparent 72%)",
};

const BORDER_MASK_STYLE: CSSProperties = {
  padding: "1px",
  mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMask:
    "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  maskComposite: "exclude",
  WebkitMaskComposite: "xor",
};

export function OpticalSurface({
  tone = "anchor",
  spotlightSize = 420,
  borderHighlight = true,
  disabled = false,
  className,
  style,
  children,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...props
}: OpticalSurfaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const isInteractive = !disabled && !prefersReducedMotion;

  const flushCoordinates = useCallback(() => {
    rafRef.current = null;
    const node = containerRef.current;
    if (!node) return;
    node.style.setProperty("--mx", `${coordsRef.current.x}px`);
    node.style.setProperty("--my", `${coordsRef.current.y}px`);
  }, []);

  const handlePointerEnter = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(event);
      if (!isInteractive || event.pointerType !== "mouse") return;
      const node = containerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      rectRef.current = rect;
      coordsRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      node.style.setProperty("--mx", `${coordsRef.current.x}px`);
      node.style.setProperty("--my", `${coordsRef.current.y}px`);
      node.style.setProperty("--optical-active", "1");
    },
    [isInteractive, onPointerEnter],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (!isInteractive || event.pointerType !== "mouse") return;
      const node = containerRef.current;
      if (!node) return;
      const rect = rectRef.current ?? (rectRef.current = node.getBoundingClientRect());
      coordsRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flushCoordinates);
      }
    },
    [flushCoordinates, isInteractive, onPointerMove],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event);
      rectRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const node = containerRef.current;
      if (!node) return;
      node.style.setProperty("--optical-active", "0");
    },
    [onPointerLeave],
  );

  const surfaceStyle = {
    "--optical-size": `${spotlightSize}px`,
    "--optical-active": "0",
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={surfaceStyle}
      className={cn("relative isolate", className)}
      {...props}
    >
      {isInteractive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] transition-opacity duration-300 ease-out"
          style={{
            opacity: "var(--optical-active, 0)",
            background: SPOTLIGHT_GRADIENTS[tone],
          }}
        />
      )}
      {isInteractive && borderHighlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300 ease-out"
          style={{
            ...BORDER_MASK_STYLE,
            opacity: "var(--optical-active, 0)",
            background: BORDER_GRADIENTS[tone],
          }}
        />
      )}
      {children}
    </div>
  );
}
