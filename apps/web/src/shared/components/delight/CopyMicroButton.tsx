"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Copy } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export interface CopyMicroButtonProps {
  copied?: boolean;
  onCopy?: () => void;
  value?: string;
  onCopied?: (value: string) => void;
  label?: string;
  copiedLabel?: string;
  variant?: "accent" | "subtle" | "ghost" | "inverse";
  size?: "xs" | "sm";
  className?: string;
  title?: string;
  ariaLabel?: string;
  liveAnnouncement?: string;
  resetMs?: number;
}

const TRANSITION_EASE = [0.16, 1, 0.3, 1] as const;

export default function CopyMicroButton({
  copied,
  onCopy,
  value,
  onCopied,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "subtle",
  size = "sm",
  className,
  title,
  ariaLabel,
  liveAnnouncement,
  resetMs = 2000,
}: CopyMicroButtonProps) {
  const [localCopied, setLocalCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isControlled = typeof copied === "boolean";
  const isCopied = isControlled ? copied : localCopied;

  const handleClick = async () => {
    if (onCopy) {
      onCopy();
      return;
    }

    if (value !== undefined) {
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        return;
      }
      setLocalCopied(true);
      onCopied?.(value);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setLocalCopied(false);
      }, resetMs);
    }
  };

  const sizeStyles =
    size === "xs"
      ? "h-7 px-2.5 gap-1 rounded-sm text-[11px]"
      : "h-8 px-3 gap-1.5 rounded-sm text-xs";

  const variantStyles =
    variant === "accent"
      ? isCopied
        ? "bg-success text-brand-accent-foreground border border-transparent"
        : "bg-brand-accent text-brand-accent-foreground border border-transparent hover:bg-brand-accent-hover"
      : variant === "inverse"
        ? isCopied
          ? "bg-teal-400/16 text-teal-300 border border-teal-400/40"
          : "bg-white/[0.08] text-surface-inverse-foreground border border-surface-inverse-border hover:border-teal-400/60 hover:text-teal-300"
        : variant === "ghost"
        ? isCopied
          ? "bg-transparent text-success border border-transparent"
          : "bg-transparent text-brand-accent border border-transparent hover:text-brand-accent-hover"
        : isCopied
          ? "bg-success-bg/70 text-success border border-success/35"
          : "bg-surface-sunken/70 text-foreground border border-neutral-border hover:border-brand-accent hover:text-brand-accent";

  const iconSize = size === "xs" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <button
      type="button"
      onClick={handleClick}
      title={title ?? (isCopied ? copiedLabel : label)}
      aria-label={ariaLabel ?? (isCopied ? copiedLabel : label)}
      className={cn(
        "inline-flex shrink-0 cursor-pointer select-none items-center justify-center font-bold transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97]",
        sizeStyles,
        variantStyles,
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isCopied ? (
          <motion.span
            key="copied"
            initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.16, ease: TRANSITION_EASE }}
            className="inline-flex items-center gap-1.5"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className={cn(iconSize, "shrink-0")}
            >
              <motion.path
                d="M3.2 8.4L6.4 11.5L12.8 4.8"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.22, ease: TRANSITION_EASE }}
              />
            </svg>
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.14, ease: TRANSITION_EASE }}
            className="inline-flex items-center gap-1.5"
          >
            <Copy className={cn(iconSize, "shrink-0")} aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">
        {isCopied ? (liveAnnouncement ?? `${copiedLabel} to clipboard`) : ""}
      </span>
    </button>
  );
}
