"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { MotionTabIndicator, SIKLO_SPRING } from "@/shared/motion";
import { PAYMENT_METHOD_META } from "../../constants/payment.constants";
import { PaymentMethod, PaymentMethodSelectorProps } from "../../types/payment.types";

export default function PaymentMethodSelector({
  allowedMethods,
  selectedMethod,
  onSelectMethod,
  label = "Select Payment Method",
  layoutId = "payment-method-selected",
}: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-foreground">
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {allowedMethods.map((method: PaymentMethod) => {
          const meta = PAYMENT_METHOD_META[method];
          const Icon = meta.icon;
          const isSelected = selectedMethod === method;

          return (
            <button
              key={method}
              type="button"
              onClick={() => onSelectMethod(method)}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-sm border p-3 text-center transition-[colors,transform] duration-150 active:scale-[0.985] ${
                isSelected
                  ? "border-transparent bg-card text-brand-accent"
                  : "border-neutral-border bg-card text-neutral-subtext hover:border-neutral-border-strong hover:text-foreground"
              }`}
            >
              {isSelected && (
                <MotionTabIndicator
                  layoutId={layoutId}
                  className="pointer-events-none absolute inset-0 rounded-sm border border-brand-accent bg-brand-accent-soft/75"
                />
              )}
              {isSelected && (
                <motion.span
                  initial={{ scale: 0.55, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SIKLO_SPRING.snappy}
                  className="absolute right-1.5 top-1.5 z-10 flex h-4 w-4 items-center justify-center rounded-sm bg-brand-accent text-brand-accent-foreground"
                >
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </motion.span>
              )}
              <Icon className="relative z-10 mb-1.5 h-5 w-5" />
              <span className="relative z-10 line-clamp-1 text-xs font-bold leading-tight">
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
