"use client";

import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SavingsFlowCardProps } from "../../types/dashboard.types";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { hasUsablePaymentAccount } from "@/shared/utils/hasUsablePaymentAccount";
import { OdometerNumber } from "@/shared/components/overdrive";

export default function SavingsFlowCard({ stats }: SavingsFlowCardProps) {
  const { data: user } = useGetCurrentName();
  const isAccountSetup = hasUsablePaymentAccount(user?.paymentAccounts);

  const netBalance = stats.totalSavingsCollected - stats.totalContributionsPaid;
  const isPositive = netBalance >= 0;

  return (
    <div className="border border-neutral-border rounded-sm bg-card overflow-hidden">
      <div className="flex items-start justify-between border-b border-neutral-border px-5 py-4 gap-3">
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-sm font-bold tracking-tight text-foreground">
            Paluwagan Cashflow
          </h3>
          <p className="text-xs text-neutral-subtext text-pretty">
            Summary of your payouts received versus total contributions.
          </p>
        </div>

        {isAccountSetup ? (
          <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/75 px-2.5 py-0.5 text-xs font-semibold text-success shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" /> Payout ready
          </span>
        ) : (
          <Link
            href="/settings"
            className="inline-flex items-center gap-1 rounded-sm bg-warning-bg/80 px-2.5 py-0.5 text-xs font-semibold text-warning transition-colors hover:opacity-85 shrink-0"
          >
            <AlertCircle className="w-3.5 h-3.5" /> Setup payout
          </Link>
        )}
      </div>

      <div className="px-5 py-4 bg-surface-sunken/50 border-b border-neutral-border flex items-end justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <span className="siklo-label text-neutral-subtext block">
            Net Standing
          </span>
          <p
            className={`text-2xl siklo-metric overflow-hidden flex items-center ${
              isPositive ? "text-success" : "text-foreground"
            }`}
          >
            <span>{isPositive ? "+" : "-"}</span>
            <OdometerNumber value={Math.abs(netBalance)} prefix="₱" />
          </p>
        </div>

        <div className="text-right space-y-1 shrink-0">
          <span className="siklo-label text-neutral-subtext block">
            Finished Cycles
          </span>
          <span className="text-sm font-bold text-foreground siklo-tabular">
            {stats.completedCyclesCount === 1
              ? "1 Cycle"
              : `${stats.completedCyclesCount} Cycles`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-neutral-border">
        <div className="p-4 sm:px-5 space-y-1 min-w-0">
          <span className="siklo-label text-neutral-subtext block">
            Payouts received
          </span>
          <p className="text-base text-success siklo-metric overflow-hidden">
            <OdometerNumber value={stats.totalSavingsCollected} prefix="₱" />
          </p>
        </div>

        <div className="p-4 sm:px-5 space-y-1 min-w-0">
          <span className="siklo-label text-neutral-subtext block">
            Total contributed
          </span>
          <p className="text-base text-foreground siklo-metric overflow-hidden">
            <OdometerNumber value={stats.totalContributionsPaid} prefix="₱" />
          </p>
        </div>
      </div>
    </div>
  );
}
