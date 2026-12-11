"use client";

import { motion } from "framer-motion";
import { SIKLO_EASE, SIKLO_VIEWPORT } from "@/shared/motion";
import { ComparisonCardProps } from "../types/hero.types";

export default function ComparisonCard({
  title,
  subtitle,
  icon,
  items,
  variant,
  direction,
  rotation,
}: ComparisonCardProps) {
  const isAdvantage = variant === "advantage";

  return (
    <motion.div
      initial={{ opacity: 0, x: direction, rotate: rotation }}
      whileInView={{ opacity: 1, x: 0, rotate: 0 }}
      viewport={SIKLO_VIEWPORT}
      transition={{ duration: 0.4, ease: SIKLO_EASE }}
      className={`flex h-full flex-col justify-between rounded-sm p-6 transition-colors duration-150 sm:p-8 md:p-10 ${
        isAdvantage
          ? "siklo-surface-anchor shadow-elevated"
          : "border border-neutral-border bg-surface-sunken/70"
      }`}
    >
      <div>
        <div
          className={`mb-7 flex items-start gap-3 border-b pb-5 ${
            isAdvantage ? "border-surface-inverse-border" : "border-neutral-border"
          }`}
        >
          <span className="mt-1 shrink-0">{icon}</span>
          <div>
            <h3
              className={`font-heading text-xl font-bold tracking-[-0.02em] sm:text-2xl ${
                isAdvantage ? "text-surface-inverse-foreground" : "text-foreground"
              }`}
            >
              {title}
            </h3>
            <span
              className={`mt-0.5 block text-xs font-semibold ${
                isAdvantage ? "text-teal-400" : "text-danger"
              }`}
            >
              {subtitle}
            </span>
          </div>
        </div>

        <ul
          className={`divide-y ${
            isAdvantage ? "divide-surface-inverse-border" : "divide-neutral-border/70"
          }`}
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
              {item.icon}
              <span
                className={`text-sm font-normal leading-relaxed ${
                  isAdvantage
                    ? "text-surface-inverse-foreground/95"
                    : "text-neutral-subtext line-through decoration-neutral-subtext/40"
                }`}
              >
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
