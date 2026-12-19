import { RefreshCw } from "lucide-react";
import DeleteGroupDialog from "../DeleteGroupDialog";
import type { GroupInfoOrganizerSectionProps } from "../../../types/group.types";

export default function GroupInfoOrganizerSection({
  organizerName,
  organizerContact,
  isCycleDone,
  isOrganizer,
  hasStarted,
  hasMinimumMembersToStart,
  hasSparseFreeChoosingSlots = false,
  isOnlyOrganizerLeft,
  isStarting,
  isDeleting,
  groupName,
  onStartCycle,
  onDeleteGroup,
}: GroupInfoOrganizerSectionProps) {
  return (
    <>
      <div className="flex items-center justify-between border-t border-neutral-border/60 pt-2.5">
        <span className="text-neutral-subtext">Organizer</span>
        <span className="font-semibold text-foreground">
          {organizerName || "Organizer"}
        </span>
      </div>

      {organizerContact && !isCycleDone && (
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-neutral-subtext">Contact</span>
          <span className="font-mono text-xs font-semibold tracking-wider text-foreground siklo-tabular">
            {organizerContact}
          </span>
        </div>
      )}

      {isOrganizer && !hasStarted && !isCycleDone && (
        <div className="flex w-full flex-col gap-2.5 border-t border-neutral-border/80 pt-4">
          {hasSparseFreeChoosingSlots && hasMinimumMembersToStart && (
            <p className="rounded-sm border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning">
              Open Free Choice slots contain gaps. Starting now will compact
              assigned turns sequentially from #1.
            </p>
          )}
          {hasMinimumMembersToStart && onStartCycle ? (
            <button
              type="button"
              disabled={isStarting || isDeleting}
              onClick={onStartCycle}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent px-4 text-sm font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover active:scale-98 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isStarting ? "animate-spin" : ""}
              />
              <span>{isStarting ? "Starting..." : "Start Cycle"}</span>
            </button>
          ) : (
            <p className="rounded-sm border border-neutral-border bg-surface-sunken/60 px-3 py-2 text-center text-xs text-neutral-subtext">
              At least 3 members are required to start the cycle.
            </p>
          )}
          {onDeleteGroup && isOnlyOrganizerLeft && (
            <DeleteGroupDialog
              isDeleting={isDeleting}
              isStarting={isStarting}
              onDelete={onDeleteGroup}
              groupName={groupName}
            />
          )}
        </div>
      )}
    </>
  );
}
