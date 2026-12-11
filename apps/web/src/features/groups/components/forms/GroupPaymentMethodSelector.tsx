"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { SIKLO_SPRING } from "@/shared/motion";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import { PAYMENT_METHOD_OPTIONS } from "../../constants/group.constants";
import type { GroupPaymentMethodSelectorProps } from "../../types/create-group-field.types";
import getPaymentMethodDetails from "../../utils/getPaymentMethodDetails";

export default function GroupPaymentMethodSelector({
  selectedMethods,
  organizerAccounts,
  isPending,
  onToggleMethod,
}: GroupPaymentMethodSelectorProps) {
  const hasLockedDigitalChannel = PAYMENT_METHOD_OPTIONS.some(
    ({ key }) => !hasPaymentAccountForMethod(organizerAccounts, key),
  );

  return (
    <div className="space-y-3">
      <div className="space-y-0.5">
        <label className="block text-xs font-bold text-foreground">
          Accepted Payment Channels
        </label>
        <span className="block text-[11px] text-neutral-subtext">
          Choose how members can send contributions. Cash works immediately;
          online channels unlock once saved in Settings.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
        {PAYMENT_METHOD_OPTIONS.map(({ key, label, icon: MethodIcon }) => {
          const isConfigured = hasPaymentAccountForMethod(
            organizerAccounts,
            key,
          );
          const isSelected = isConfigured && selectedMethods.includes(key);

          return (
            <button
              key={key}
              type="button"
              disabled={isPending || !isConfigured}
              onClick={() => onToggleMethod(key)}
              className={`flex items-start justify-between gap-3 rounded-sm border p-3.5 text-left transition-[colors,transform] duration-150 ${
                !isConfigured
                  ? "cursor-not-allowed border-neutral-border bg-surface-sunken/60 text-neutral-subtext opacity-75"
                  : isSelected
                    ? "cursor-pointer border-brand-accent bg-brand-accent-soft/75 text-foreground active:scale-[0.985]"
                    : "cursor-pointer border-neutral-border bg-card text-neutral-subtext hover:border-neutral-border-strong active:scale-[0.985]"
              }`}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <span
                  className={`shrink-0 rounded-sm p-2 ${
                    isSelected
                      ? "bg-brand-accent text-brand-accent-foreground"
                      : "bg-neutral-table-stripe text-neutral-subtext"
                  }`}
                >
                  <MethodIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-foreground">
                    {label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-neutral-subtext">
                    {isConfigured
                      ? getPaymentMethodDetails(key, organizerAccounts)
                      : "Optional: add in Settings"}
                  </span>
                </span>
              </div>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border-2 transition-colors ${
                  isSelected
                    ? "border-brand-accent bg-brand-accent text-brand-accent-foreground"
                    : "border-neutral-border bg-background"
                }`}
              >
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={SIKLO_SPRING.snappy}
                    className="inline-flex"
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </motion.span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {hasLockedDigitalChannel && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-neutral-border bg-surface-sunken/50 px-3.5 py-2.5 text-[11px] text-neutral-subtext">
          <span>
            Want to accept GCash, Maya, or Bank transfers? Add your receiving
            account anytime.
          </span>
          <Link
            href="/settings"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-accent transition-colors hover:text-brand-accent-hover"
          >
            <span>Open Settings</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
