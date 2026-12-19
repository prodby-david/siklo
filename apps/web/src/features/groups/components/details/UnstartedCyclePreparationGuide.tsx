"use client";

import {
  Rocket,
  Users,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Wallet,
  ShieldAlert,
} from "lucide-react";
import type { UnstartedCyclePreparationGuideProps } from "../../types/group.types";
import PreparationGuideStepItem from "./elements/PreparationGuideStepItem";
import PreparationGuideInviteBox from "./elements/PreparationGuideInviteBox";

export default function UnstartedCyclePreparationGuide({
  isOrganizer,
  membershipsCount,
  maxMembers,
  inviteCode,
  copied,
  onCopyInviteCode,
  payoutSequence,
}: UnstartedCyclePreparationGuideProps) {
  const minRequiredMembers = Math.min(3, maxMembers);
  const isReadyToStart = membershipsCount >= minRequiredMembers;
  const progressPercent = Math.min(
    100,
    Math.round((membershipsCount / maxMembers) * 100)
  );

  return (
    <section className="flex w-full flex-col gap-5 rounded-sm border border-neutral-border bg-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-border/80 pb-4 sm:flex-row sm:items-center">
        <h2 className="siklo-display flex items-center gap-2 text-base text-foreground sm:text-lg">
          <Rocket className="h-4 w-4 text-brand-accent" />
          <span>Getting Ready to Start</span>
        </h2>

        <div className="inline-flex items-center gap-1.5 self-start rounded-sm bg-surface-sunken px-3 py-1 text-xs font-semibold text-foreground siklo-tabular sm:self-auto">
          <Users className="h-3.5 w-3.5 text-neutral-subtext" />
          <span>
            {membershipsCount} / {maxMembers} Joined
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">
            Group Member Progress
          </span>
          <span className="font-bold text-brand-accent siklo-tabular">
            {progressPercent}% Complete
          </span>
        </div>
        <progress
          className="siklo-progress block h-2"
          value={progressPercent}
          max={100}
          aria-label={`${membershipsCount} of ${maxMembers} member slots filled`}
        />
        {!isReadyToStart && (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-warning">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>
              Need at least {minRequiredMembers} members to start ({minRequiredMembers - membershipsCount} more needed)
            </span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <PreparationGuideStepItem
          stepNumber={1}
          title="Required Members"
          description={
            membershipsCount >= minRequiredMembers
              ? `Ready: ${membershipsCount} members joined.`
              : `Invite at least ${minRequiredMembers} members.`
          }
          icon={
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                membershipsCount >= minRequiredMembers
                  ? "text-success"
                  : "text-neutral-subtext/50"
              }`}
            />
          }
        />

        <PreparationGuideStepItem
          stepNumber={2}
          title="Turn Slot Selection"
          description={
            payoutSequence === "FREECHOOSING"
              ? "Members pick turn positions in the queue."
              : "Turn order assigns automatically at start."
          }
          icon={<Calendar className="w-4 h-4 text-brand-accent shrink-0" />}
        />

        <PreparationGuideStepItem
          stepNumber={3}
          title="Payout Details"
          description="Add GCash, Maya, or Bank in Settings to receive payouts."
          icon={<Wallet className="h-4 w-4 shrink-0 text-winner-payout" />}
        />

        <PreparationGuideStepItem
          stepNumber={4}
          title="Start Cycle"
          description={
            isOrganizer
              ? "Click Start Cycle in Group Details once at least 3 members join."
              : "Organizer starts the cycle once at least 3 members join."
          }
          icon={<ShieldAlert className="h-4 w-4 shrink-0 text-warning" />}
        />
      </div>

      {isOrganizer && inviteCode && !isReadyToStart && (
        <PreparationGuideInviteBox
          inviteCode={inviteCode}
          copied={copied}
          onCopyInviteCode={onCopyInviteCode}
        />
      )}
    </section>
  );
}
