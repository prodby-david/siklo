import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ExtendedGroup } from "@/features/groups/types/group.types";
import CycleStatusBadge from "./CycleStatusBadge";

interface CycleCardProps {
  group: ExtendedGroup;
}

export default function CycleCard({ group }: CycleCardProps) {
  const membershipsCount = group._count?.memberships ?? 0;
  const percentFilled = Math.min(
    100,
    Math.round((membershipsCount / group.maxMembers) * 100),
  );
  const hasStarted = Boolean(group.startDate);
  const effectiveMembers =
    hasStarted && membershipsCount > 0 ? membershipsCount : group.maxMembers;
  const poolTotal = Number(group.contributionAmount) * effectiveMembers;

  return (
    <article className="flex flex-col justify-between gap-4 rounded-sm border border-neutral-border bg-card p-5 transition-colors duration-150 hover:border-neutral-border-strong">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-sm bg-surface-sunken px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-subtext">
            {group.billingCycle}
          </span>
          <CycleStatusBadge
            hasStarted={hasStarted}
            isCycleDone={Boolean(group.isCycleDone)}
          />
        </div>

        <div className="space-y-1 min-w-0">
          <p className="truncate text-base font-bold tracking-[-0.015em] text-foreground">
            {group.name}
          </p>
          {group.description && (
            <p className="line-clamp-1 text-xs leading-relaxed text-neutral-subtext">
              {group.description}
            </p>
          )}
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-neutral-border/80 pt-3">
          <div className="flex flex-col min-w-0">
            <span className="siklo-label text-neutral-subtext">
              Pool Total
            </span>
            <p className="mt-1 text-lg text-foreground siklo-metric truncate">
              <span className="siklo-currency text-neutral-subtext">₱</span>
              {poolTotal.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col text-right shrink-0">
            <span className="siklo-label text-neutral-subtext">
              Per Turn
            </span>
            <p className="mt-1 text-sm font-semibold text-neutral-subtext siklo-tabular leading-none">
              ₱{Number(group.contributionAmount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-neutral-subtext">Members</span>
            <span className="font-semibold text-foreground siklo-tabular">
              {membershipsCount}/{group.maxMembers}
            </span>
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
        className="group mt-1 min-h-[38px] flex items-center justify-center gap-1.5 rounded-sm border border-neutral-border bg-surface-sunken/70 px-4 py-2 text-center text-xs font-semibold text-foreground transition-colors duration-150 hover:bg-brand-accent hover:text-brand-accent-foreground hover:border-brand-accent cursor-pointer"
      >
        <span>Open Group</span>
        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </article>
  );
}
