import { RotateCw, CheckCircle2 } from "lucide-react";
import GroupAnnouncementDialog from "../../GroupAnnouncementDialog";
import type { GroupTurnShowcaseHeaderProps } from "@/features/groups/types/showcase.types";

export default function GroupTurnShowcaseHeader({
  payoutSequence,
  groupId,
  isOrganizer,
  hasStarted,
  isCycleDone,
  currentCycle,
  cycleDuration,
}: GroupTurnShowcaseHeaderProps) {
  const sequenceLabel =
    payoutSequence === "RANDOM"
      ? "Random Sequence"
      : payoutSequence === "FREECHOOSING"
      ? "Free Choice Slots"
      : "First Come First Served";

  return (
    <div className="flex flex-col justify-between gap-3 border-b border-neutral-border/80 pb-4 lg:flex-row lg:items-center">
      <div className="flex flex-wrap items-center gap-2.5">
        <RotateCw className="h-4 w-4 shrink-0 text-brand-accent" />
        <h2 className="siklo-display text-balance text-lg text-foreground sm:text-xl">
          Cycle Turn Queue
        </h2>
        <span className="rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-medium text-neutral-subtext">
          {sequenceLabel}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isOrganizer && hasStarted && !isCycleDone && (
          <GroupAnnouncementDialog groupId={groupId} />
        )}

        <div className="flex items-center gap-1.5 rounded-sm bg-surface-sunken/80 px-3 py-1.5 text-xs">
          {isCycleDone ? (
            <span className="flex items-center gap-1.5 font-semibold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Cycle Finished
            </span>
          ) : (
            <span className="font-semibold text-foreground siklo-tabular">
              Cycle {currentCycle} of {cycleDuration}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
