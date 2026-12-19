"use client";

import Link from "next/link";
import formatDate from "@/shared/utils/formatDate";
import { LogIn, Crown, UserCheck, CheckCircle2, Activity, Clock } from "lucide-react";
import { useGetCurrentName } from "@/features/users/hooks/useGetCurrentName";
import { GroupCardItemProps } from "@/features/groups/types/group.types";

export default function GroupCardItem({ group }: GroupCardItemProps) {
  const { data: currentUser } = useGetCurrentName();
  const isOrganizer = currentUser?.id === group.organizerId;

  const membershipsCount = group._count?.memberships ?? 0;
  const percentFilled = Math.min(
    100,
    (membershipsCount / group.maxMembers) * 100,
  );
  const isDateNull = group.startDate
    ? formatDate(group.startDate)
    : "Not started";

  const isCycleDone = group.isCycleDone ?? false;
  const contributionNum = Number(group.contributionAmount || 0);
  const activeMembersCount =
    group._count?.memberships ?? group.memberships?.length ?? 0;
  const effectiveMembers =
    group.startDate && activeMembersCount > 0
      ? activeMembersCount
      : group.maxMembers;
  const totalPool = contributionNum * effectiveMembers;

  return (
    <div
      key={group.id}
      className="group flex min-w-0 flex-col justify-between gap-4 rounded-sm border border-neutral-border bg-card p-5 transition-colors duration-150 hover:border-neutral-border-strong"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            {isCycleDone ? (
              <span className="inline-flex items-center gap-1 font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </span>
            ) : group.startDate ? (
              <span className="inline-flex items-center gap-1 font-semibold text-brand-accent">
                <Activity className="h-3.5 w-3.5" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-warning">
                <Clock className="h-3.5 w-3.5" />
                Pending
              </span>
            )}
            <span className="h-3 w-px bg-neutral-border" aria-hidden="true" />
            <span className="font-medium text-neutral-subtext">
              {group.billingCycle}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
              isOrganizer ? "text-brand-gold" : "text-neutral-subtext"
            }`}
          >
            {isOrganizer ? (
              <>
                <Crown className="h-3.5 w-3.5" /> Organizer
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5" /> Member
              </>
            )}
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="line-clamp-1 text-base font-bold tracking-tight text-foreground sm:text-lg">
            {group.name}
          </h2>
          {group.description && (
            <p className="line-clamp-1 text-xs text-neutral-subtext">
              {group.description}
            </p>
          )}
        </div>

        <div className="rounded-sm bg-surface-sunken/70 px-3.5 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-neutral-subtext">
                Contribution
              </span>
              <p className="siklo-metric mt-1 truncate text-xl text-foreground">
                <span className="siklo-currency text-brand-accent">₱</span>
                {contributionNum.toLocaleString()}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="block text-[11px] font-medium text-neutral-subtext">
                Payout Pool
              </span>
              <p className="mt-1 text-sm font-bold leading-none text-foreground siklo-tabular">
                <span className="siklo-currency text-neutral-subtext">₱</span>
                {totalPool.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-neutral-subtext siklo-tabular">
              {membershipsCount} / {group.maxMembers} members
            </span>
            <span className="font-medium text-foreground">{isDateNull}</span>
          </div>
          <progress
            className="siklo-progress block h-1.5"
            value={percentFilled}
            max={100}
            aria-label={`${membershipsCount} of ${group.maxMembers} members joined`}
          />
        </div>
      </div>

      <Link
        href={`/group/${group.id}`}
        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm border border-neutral-border bg-surface-sunken/50 px-4 text-center text-xs font-semibold text-foreground transition-colors duration-150 hover:border-brand-accent hover:bg-brand-accent hover:text-brand-accent-foreground"
      >
        <LogIn className="h-4 w-4" />
        <span>{isCycleDone ? "Review Ledger" : "Open Group"}</span>
      </Link>
    </div>
  );
}
