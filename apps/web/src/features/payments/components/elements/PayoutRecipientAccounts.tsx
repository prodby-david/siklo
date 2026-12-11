"use client";

import { useState } from "react";
import { AlertTriangle, Building2, Smartphone, Wallet } from "lucide-react";
import { toast } from "sonner";
import type { PaymentAccountDetailsDTO } from "@siklo/shared-schemas";
import { hasPaymentAccountForMethod } from "@/shared/utils/hasUsablePaymentAccount";
import PayoutAccountRow from "./PayoutAccountRow";

interface PayoutRecipientAccountsProps {
  paymentAccounts?: PaymentAccountDetailsDTO | null;
  preferredPaymentMethod?: string | null;
  legacyAccountDetails?: string | null;
  allowedMethods?: string[];
}

export default function PayoutRecipientAccounts({
  paymentAccounts,
  preferredPaymentMethod,
  legacyAccountDetails,
  allowedMethods,
}: PayoutRecipientAccountsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const hasGcash = Boolean(paymentAccounts?.gcashNumber?.trim());
  const hasMaya = Boolean(paymentAccounts?.mayaNumber?.trim());
  const hasBank = Boolean(paymentAccounts?.bankAccountNumber?.trim());
  const hasSavedAccount = hasGcash || hasMaya || hasBank;
  const hasLegacyDetails = Boolean(legacyAccountDetails?.trim());
  const isCashAllowed =
    !allowedMethods ||
    allowedMethods.length === 0 ||
    allowedMethods.includes("CASH");
  const hasMatchingDigitalAccount =
    isCashAllowed ||
    !allowedMethods ||
    allowedMethods.some((method) =>
      hasPaymentAccountForMethod(paymentAccounts, method),
    );

  const handleCopy = (value: string, accountKey: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(accountKey);
    toast.success(`Copied: ${value}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <section className="space-y-2.5 rounded-sm border border-neutral-border bg-surface-sunken/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Wallet className="h-3.5 w-3.5 text-brand-accent" />
          <span>Recipient Payout Accounts</span>
        </span>
        {preferredPaymentMethod && (
          <span className="rounded-sm border border-neutral-border bg-card px-2.5 py-0.5 text-[10px] font-semibold text-neutral-subtext">
            {preferredPaymentMethod.replace("_", " ")}
          </span>
        )}
      </div>

      {hasSavedAccount ? (
        <div className="space-y-2">
          {hasGcash && paymentAccounts?.gcashNumber && (
            <PayoutAccountRow
              accountKey="gcash"
              label="GCash"
              value={paymentAccounts.gcashNumber}
              accountName={paymentAccounts.gcashName}
              icon={Smartphone}
              iconClassName="text-brand-accent"
              copiedKey={copiedKey}
              onCopy={handleCopy}
            />
          )}
          {hasMaya && paymentAccounts?.mayaNumber && (
            <PayoutAccountRow
              accountKey="maya"
              label="Maya"
              value={paymentAccounts.mayaNumber}
              accountName={paymentAccounts.mayaName}
              icon={Smartphone}
              iconClassName="text-success"
              copiedKey={copiedKey}
              onCopy={handleCopy}
            />
          )}
          {hasBank && paymentAccounts?.bankAccountNumber && (
            <PayoutAccountRow
              accountKey="bank"
              label={paymentAccounts.bankName || "Bank"}
              value={paymentAccounts.bankAccountNumber}
              accountName={paymentAccounts.bankName}
              icon={Building2}
              iconClassName="text-warning"
              copiedKey={copiedKey}
              onCopy={handleCopy}
            />
          )}
          {!isCashAllowed && !hasMatchingDigitalAccount && (
            <div className="flex items-start gap-2 rounded-sm border border-warning-border bg-warning-bg/75 p-2.5 text-xs text-warning">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p className="leading-relaxed">
                Saved account does not match this circle&apos;s accepted digital
                channel. Ask this member to update Settings before disbursing.
              </p>
            </div>
          )}
        </div>
      ) : hasLegacyDetails && legacyAccountDetails ? (
        <PayoutAccountRow
          accountKey="legacy"
          label="Account"
          value={legacyAccountDetails}
          icon={Wallet}
          iconClassName="text-brand-accent"
          copiedKey={copiedKey}
          onCopy={handleCopy}
        />
      ) : isCashAllowed ? (
        <p className="py-1 text-xs font-medium text-neutral-subtext">
          Cash / In-person Handover (No digital accounts saved by member)
        </p>
      ) : (
        <div className="flex items-start gap-2 rounded-sm border border-warning-border bg-warning-bg/75 p-2.5 text-xs text-warning">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p className="leading-relaxed">
            No digital payout account saved by this member yet. Ask them to add
            GCash, Maya, or Bank in Settings before disbursing.
          </p>
        </div>
      )}
    </section>
  );
}
