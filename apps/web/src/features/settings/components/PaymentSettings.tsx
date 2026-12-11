"use client";

import { useState, type FormEvent } from "react";
import { usePaymentSettings } from "../hooks/usePaymentSettings";
import ActionStateLabel from "@/shared/components/feedback/ActionStateLabel";
import { Button } from "@/shared/components/ui/button";
import PaymentAccountSection from "./PaymentAccountSection";
import { PAYMENT_ACCOUNT_SECTIONS } from "../constants/settings.constants";
import type { PaymentAccountId } from "../types/payment-settings.types";
import {
  hasSavedAccountValue,
  restoreSavedAccount,
} from "../utils/paymentSettings.utils";

export default function PaymentSettings() {
  const {
    formData,
    userAccounts,
    handleChange,
    handleSubmit,
    isSubmitting,
  } = usePaymentSettings();

  const [editingAccount, setEditingAccount] =
    useState<PaymentAccountId | null>(null);

  const handleToggleEditing = (accountId: PaymentAccountId) => {
    if (editingAccount === accountId) {
      restoreSavedAccount(accountId, userAccounts, handleChange);
      setEditingAccount(null);
      return;
    }
    setEditingAccount(accountId);
  };

  const handleFormSubmit = (e: FormEvent) => {
    handleSubmit(e, () => {
      setEditingAccount(null);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="border-b border-neutral-border pb-4">
        <h3 className="text-base sm:text-lg siklo-display text-foreground">
          Payment & Payout Accounts
        </h3>
        <p className="text-xs sm:text-sm text-neutral-subtext mt-1">
          Save your default payment details for creating groups or receiving payouts.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5">
        {PAYMENT_ACCOUNT_SECTIONS.map((account) => (
          <PaymentAccountSection
            key={account.id}
            config={account}
            values={formData}
            hasSavedValue={hasSavedAccountValue(account.id, userAccounts)}
            isEditing={editingAccount === account.id}
            onChange={handleChange}
            onToggleEditing={() => handleToggleEditing(account.id)}
          />
        ))}

        <div className="pt-2 flex items-center gap-3">
          <Button
            type="submit"
            variant="brand"
            disabled={isSubmitting}
            className="px-6 text-xs sm:text-sm"
          >
            <ActionStateLabel
              state={isSubmitting ? "loading" : "idle"}
              idleLabel="Save Payment Details"
              loadingLabel="Saving..."
            />
          </Button>
        </div>
      </form>
    </div>
  );
}
