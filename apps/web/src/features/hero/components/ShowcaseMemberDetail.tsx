"use client";

import { ShieldCheck } from "lucide-react";
import { MotionPanelSwap } from "@/shared/motion";
import {
  CycleProgressRing,
  OdometerNumber,
  OpticalSurface,
} from "@/shared/components/overdrive";
import UserAvatar from "@/shared/components/avatar/UserAvatar";
import { defaultMembers } from "../constants/hero.mocks";
import type { ShowcaseMemberDetailProps } from "../types/hero.types";

const DEFAULT_TOTAL_MEMBERS = defaultMembers.length;
const DEFAULT_TOTAL_POOL = defaultMembers.reduce(
  (sum, member) => sum + member.contributionAmount,
  0,
);

export default function ShowcaseMemberDetail({
  member,
  totalMembers = DEFAULT_TOTAL_MEMBERS,
  totalPool = DEFAULT_TOTAL_POOL,
}: ShowcaseMemberDetailProps) {
  const safeTotalMembers = Math.max(totalMembers, 1);
  const rotationProgress = (member.payoutTurn / safeTotalMembers) * 100;

  return (
    <OpticalSurface
      tone="anchor"
      borderHighlight={false}
      spotlightSize={440}
      className="siklo-surface-anchor flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5"
    >
      <div className="flex flex-col gap-6">
        <MotionPanelSwap panelKey={member.payoutTurn}>
          <div className="flex items-center gap-4">
            <UserAvatar
              name={member.name}
              className="h-14 w-14 border border-teal-400/35"
            />
            <div className="min-w-0">
              <span className="text-xs font-bold text-teal-400">
                Selected Recipient
              </span>
              <h4 className="truncate text-xl font-extrabold tracking-tight text-surface-inverse-foreground">
                {member.name}
              </h4>
            </div>
          </div>
        </MotionPanelSwap>

        <div className="flex items-center justify-between gap-4 border-y border-surface-inverse-border py-5">
          <div>
            <span className="text-xs font-medium tracking-[0.02em] text-surface-inverse-muted">
              Total Lump Sum Payout
            </span>
            <div className="siklo-metric mt-1.5 text-4xl text-teal-400">
              <OdometerNumber
                value={totalPool}
                prefix="₱"
                prefixClassName="text-teal-300"
              />
            </div>
          </div>

          <CycleProgressRing
            progress={rotationProgress}
            segments={safeTotalMembers}
            size={56}
            strokeWidth={4.5}
            tone="anchor"
            label={`Turn ${member.payoutTurn} of ${safeTotalMembers}`}
          >
            <span className="siklo-tabular text-xs font-bold text-teal-300">
              #{member.payoutTurn}
            </span>
          </CycleProgressRing>
        </div>

        <div className="divide-y divide-surface-inverse-border text-sm">
          <div className="flex items-center justify-between py-3">
            <span className="text-surface-inverse-muted">
              Payout Queue Position
            </span>
            <span className="siklo-tabular inline-flex items-center gap-1 font-semibold text-surface-inverse-foreground">
              <span>Turn #</span>
              <OdometerNumber value={member.payoutTurn} />
              <span>of {safeTotalMembers}</span>
            </span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-surface-inverse-muted">
              Individual Contribution
            </span>
            <span className="siklo-tabular font-sans font-semibold text-surface-inverse-foreground">
              <OdometerNumber value={member.contributionAmount} prefix="₱" />
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-surface-inverse-border pt-5">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-[0.02em] text-teal-400">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Ledger Verification</span>
        </div>
        <p className="text-pretty text-xs leading-[1.68] tracking-[0.005em] text-surface-inverse-muted sm:text-sm">
          Contributions are verified by the organizer, and each turn closes once
          the recipient confirms payout receipt.
        </p>
      </div>
    </OpticalSurface>
  );
}
