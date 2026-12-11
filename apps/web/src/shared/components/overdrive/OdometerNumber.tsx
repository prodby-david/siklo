"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/shared/lib/utils";
import type { OdometerNumberProps } from "./overdrive.types";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const DIGIT_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 30,
  mass: 0.65,
};

interface DigitReelProps {
  digit: number;
  animateOnMount: boolean;
}

function DigitReel({ digit, animateOnMount }: DigitReelProps) {
  return (
    <span className="inline-flex h-[1.2em] items-start overflow-hidden leading-none">
      <motion.span
        initial={animateOnMount ? { y: "0%" } : false}
        animate={{ y: `-${digit * 10}%` }}
        transition={DIGIT_SPRING}
        className="flex h-[12em] shrink-0 flex-col will-change-transform"
      >
        {DIGITS.map((num) => (
          <span
            key={num}
            className="inline-flex h-[1.2em] shrink-0 items-center justify-center leading-none"
          >
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function OdometerNumber({
  value,
  prefix = "",
  suffix = "",
  prefixClassName,
  suffixClassName,
  locale = "en-PH",
  minimumFractionDigits = 0,
  maximumFractionDigits = 0,
  className,
  animateOnMount = false,
}: OdometerNumberProps) {
  const prefersReducedMotion = useReducedMotion();

  const formattedNumber = useMemo(() => {
    const safeValue = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(safeValue);
  }, [locale, maximumFractionDigits, minimumFractionDigits, value]);

  const fullText = `${prefix}${formattedNumber}${suffix}`;

  const tokens = useMemo(() => {
    const chars = Array.from(formattedNumber);
    const total = chars.length;
    return chars.map((char, index) => {
      const code = char.charCodeAt(0);
      const isDigit = code >= 48 && code <= 57;
      const rightIndex = total - 1 - index;
      return {
        char,
        isDigit,
        digit: isDigit ? code - 48 : -1,
        key: `${isDigit ? "d" : "s"}-${rightIndex}`,
      };
    });
  }, [formattedNumber]);

  const resolvedPrefixClass = cn(
    prefix === "₱" && "siklo-currency",
    prefixClassName
  );

  if (prefersReducedMotion) {
    return (
      <span className={cn("font-sans siklo-tabular inline-flex items-baseline", className)}>
        {prefix && <span className={resolvedPrefixClass}>{prefix}</span>}
        {formattedNumber}
        {suffix && <span className={suffixClassName}>{suffix}</span>}
      </span>
    );
  }

  return (
    <span className={cn("font-sans siklo-tabular inline-flex items-center leading-none", className)}>
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true" className="inline-flex items-center leading-none">
        {prefix && (
          <span
            className={cn(
              "inline-flex h-[1.2em] items-center leading-none",
              resolvedPrefixClass
            )}
          >
            {prefix}
          </span>
        )}
        {tokens.map((token) =>
          token.isDigit ? (
            <DigitReel
              key={token.key}
              digit={token.digit}
              animateOnMount={animateOnMount}
            />
          ) : (
            <span
              key={token.key}
              className="inline-flex h-[1.2em] items-center leading-none"
            >
              {token.char}
            </span>
          )
        )}
        {suffix && (
          <span
            className={cn(
              "inline-flex h-[1.2em] items-center leading-none",
              suffixClassName
            )}
          >
            {suffix}
          </span>
        )}
      </span>
    </span>
  );
}
