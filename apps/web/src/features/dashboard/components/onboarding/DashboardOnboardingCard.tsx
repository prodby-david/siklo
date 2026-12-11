"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CycleMilestoneSeal } from "@/shared/components/delight";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { hasUsablePaymentAccount } from "@/shared/utils/hasUsablePaymentAccount";
import JoinGroupModal from "@/features/groups/components/modals/JoinGroupModal";
import CreateGroupButton from "@/features/groups/components/buttons/CreateGroup";

export default function DashboardOnboardingCard() {
  const { data: user } = useGetCurrentName();
  const isAccountSetup = hasUsablePaymentAccount(user?.paymentAccounts);

  return (
    <section className="w-full siklo-surface overflow-hidden">
      <div className="siklo-surface-anchor border-b border-surface-inverse-border p-6 sm:p-7">
        <h2 className="text-lg sm:text-xl siklo-display text-surface-inverse-foreground">
          Get Started with Siklo
        </h2>
        <p className="text-[13px] sm:text-sm text-surface-inverse-muted mt-1.5 leading-relaxed tracking-[0.005em] text-pretty max-w-[60ch]">
          Join or start your first savings circle right away. Cash works out of
          the box, and digital accounts are optional.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-border">
        <div className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-brand-primary text-primary-foreground text-xs font-bold siklo-tabular">
              1
            </span>

            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-bold tracking-[-0.015em] text-foreground leading-snug text-balance">
                Join a Savings Circle
              </h3>
              <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty">
                Enter an organizer&apos;s invite code to claim an open rotation
                slot right away.
              </p>
            </div>
          </div>

          <div className="pt-3.5 border-t border-neutral-border flex items-center justify-between">
            <JoinGroupModal />
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-surface-sunken text-foreground text-xs font-bold siklo-tabular">
              2
            </span>

            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-bold tracking-[-0.015em] text-foreground leading-snug text-balance">
                Start Your Own Circle
              </h3>
              <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty">
                Launch a cash circle immediately, set your schedule, and invite
                trusted members.
              </p>
            </div>
          </div>

          <div className="pt-3.5 border-t border-neutral-border flex items-center justify-between">
            <CreateGroupButton />
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              {isAccountSetup ? (
                <CycleMilestoneSeal size={28} tone="success" variant="complete" />
              ) : (
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-sm bg-surface-sunken text-foreground text-xs font-bold siklo-tabular">
                  3
                </span>
              )}
              {isAccountSetup ? (
                <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/75 px-2.5 py-0.5 text-xs font-semibold text-success">
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-sm bg-surface-sunken px-2.5 py-0.5 text-xs font-semibold text-neutral-subtext">
                  Optional
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-bold tracking-[-0.015em] text-foreground leading-snug text-balance">
                Add Digital Payout
              </h3>
              <p className="text-[13px] text-neutral-subtext leading-relaxed text-pretty">
                Add GCash, Maya, or your bank account anytime to enable online
                payouts and collections.
              </p>
            </div>
          </div>

          <div className="pt-3.5 border-t border-neutral-border">
            <Link
              href="/settings"
              className="inline-flex min-h-[40px] items-center justify-between w-full px-4 rounded-sm text-xs font-semibold border border-neutral-border bg-card text-foreground hover:border-neutral-border-strong hover:bg-surface-sunken/60 transition-colors cursor-pointer group"
            >
              <span>
                {isAccountSetup ? "Manage Payment Accounts" : "Add in Settings"}
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
