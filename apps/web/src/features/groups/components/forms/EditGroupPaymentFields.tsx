import Link from "next/link";
import { ArrowUpRight, Check, CreditCard } from "lucide-react";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import { PAYMENT_METHOD_OPTIONS } from "../../constants/group.constants";
import type { EditGroupPaymentFieldsProps } from "../../types/edit-group.types";

export default function EditGroupPaymentFields({
  allowedMethods,
  organizerAccounts,
  paymentDetails,
  isSubmitting,
  onToggleMethod,
  onPaymentDetailsChange,
}: EditGroupPaymentFieldsProps) {
  const hasLockedDigitalChannel = PAYMENT_METHOD_OPTIONS.some(
    ({ key }) => !hasPaymentAccountForMethod(organizerAccounts, key),
  );

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <CreditCard className="h-4 w-4 text-brand-accent" />
          <span>Allowed Payment Methods</span>
        </label>
        <span className="block text-[10px] text-neutral-subtext">
          Select 1 or more payment channels members can use. Online channels
          unlock once saved in Settings.
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        {PAYMENT_METHOD_OPTIONS.map(({ key, label, icon: IconComponent }) => {
          const isConfigured = hasPaymentAccountForMethod(
            organizerAccounts,
            key,
          );
          const isSelected = allowedMethods.includes(key);
          const isLocked = !isSelected && !isConfigured;

          return (
            <button
              key={key}
              type="button"
              disabled={isSubmitting || isLocked}
              onClick={() => onToggleMethod(key)}
              className={`relative flex items-center justify-center gap-2 rounded-sm border px-3 py-3 text-xs font-bold transition-colors ${
                isLocked
                  ? "cursor-not-allowed border-neutral-border bg-surface-sunken/60 text-neutral-subtext opacity-70"
                  : isSelected
                    ? "cursor-pointer border-brand-accent bg-brand-accent text-brand-accent-foreground"
                    : "cursor-pointer border-neutral-border bg-card text-neutral-subtext hover:border-brand-accent/50 hover:text-foreground"
              }`}
            >
              <IconComponent className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
              {isSelected && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-sm border-2 border-card bg-success text-brand-accent-foreground">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasLockedDigitalChannel && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-neutral-border bg-surface-sunken/50 px-3 py-2 text-[11px] text-neutral-subtext">
          <span>
            Add GCash, Maya, or Bank in Settings to enable online channels.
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

      <div className="space-y-1 pt-1">
        <label className="text-xs font-bold text-foreground">
          Organizer Payment Account Details
        </label>
        <textarea
          rows={3}
          placeholder={
            "e.g. GCash: 09171234567 (Juan D.)\nBDO Bank: 1234567890 (Juan Dela Cruz)\nMaya: 09171234567"
          }
          disabled={isSubmitting}
          value={paymentDetails}
          onChange={(event) => onPaymentDetailsChange(event.target.value)}
          className="min-h-[84px] w-full resize-none rounded-sm border border-neutral-border bg-background p-3 text-xs leading-relaxed text-foreground focus:border-brand-accent focus:outline-none"
        />
      </div>
    </div>
  );
}
