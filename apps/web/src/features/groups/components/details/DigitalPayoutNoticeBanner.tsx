"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";

interface DigitalPayoutNoticeBannerProps {
  allowedMethods: string[];
}

function getRequiredChannelsLabel(allowedMethods: string[]): string {
  const hasEWallet = allowedMethods.includes("E_WALLET");
  const hasBank = allowedMethods.includes("BANK_TRANSFER");

  if (hasEWallet && hasBank) return "GCash, Maya, or Bank account";
  if (hasEWallet) return "GCash or Maya account";
  if (hasBank) return "bank account";
  return "digital payout account";
}

export default function DigitalPayoutNoticeBanner({
  allowedMethods,
}: DigitalPayoutNoticeBannerProps) {
  const channelLabel = getRequiredChannelsLabel(allowedMethods);

  return (
    <section className="flex flex-col gap-3 rounded-sm border border-warning-border bg-warning-bg/75 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-warning/15 text-warning">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-foreground">
            Digital Payout Account Needed
          </h2>
          <p className="text-xs leading-relaxed text-neutral-subtext">
            This circle disburses payouts digitally. Add your {channelLabel} in
            Settings before your turn.
          </p>
        </div>
      </div>

      <Link
        href="/settings?tab=payments"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-sm bg-brand-accent px-4 text-xs font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover active:scale-98"
      >
        <span>Add in Settings</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </section>
  );
}
