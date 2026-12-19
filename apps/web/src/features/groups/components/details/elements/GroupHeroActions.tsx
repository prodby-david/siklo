import { AlertCircle, Clock, CreditCard, ShieldCheck } from "lucide-react";
import type { GroupHeroActionsProps } from "../../../types/group.types";

export default function GroupHeroActions({
  hasStarted,
  isCycleDone = false,
  isOrganizer = false,
  isOrganizerParticipating = true,
  isCurrentUserPaid = false,
  isCurrentUserPending = false,
  isCurrentUserRejected = false,
  roundId = "",
  isUserMember = true,
  currentTurn = 1,
  onOpenPay,
}: GroupHeroActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-1">
      {isCycleDone ? (
        <div className="inline-flex items-center gap-2 rounded-sm border border-success/35 bg-success-bg px-4 py-2.5 text-xs font-bold text-success">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>All Rotations Completed</span>
        </div>
      ) : hasStarted ? (
        isOrganizer && !isOrganizerParticipating ? (
          <div className="inline-flex items-center gap-2 rounded-sm border border-surface-inverse-border bg-white/[0.08] px-4 py-2.5 text-xs font-semibold text-surface-inverse-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" />
            <span>Facilitating Turn #{currentTurn}</span>
          </div>
        ) : isCurrentUserPaid ? (
          <div className="inline-flex items-center gap-2 rounded-sm border border-success/35 bg-success-bg px-4 py-2.5 text-xs font-bold text-success">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Turn #{currentTurn} Paid</span>
          </div>
        ) : isCurrentUserPending ? (
          <div className="inline-flex items-center gap-2 rounded-sm border border-warning/35 bg-warning-bg px-4 py-2.5 text-xs font-bold text-warning">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Awaiting Verification</span>
          </div>
        ) : roundId && isUserMember ? (
          <>
            {isCurrentUserRejected && (
              <div className="inline-flex items-center gap-2 rounded-sm border border-danger-border bg-danger-bg px-3.5 py-2 text-xs font-bold text-danger">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Previous payment rejected</span>
              </div>
            )}
            <button
              type="button"
              onClick={onOpenPay}
              className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-sm bg-brand-accent px-5 text-sm font-extrabold text-brand-accent-foreground shadow-accent transition-colors duration-150 hover:bg-brand-accent-hover active:scale-98"
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>
                {isCurrentUserRejected
                  ? `Re-submit Contribution (Turn #${currentTurn})`
                  : `Pay Contribution (Turn #${currentTurn})`}
              </span>
            </button>
          </>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-sm border border-danger-border bg-danger-bg px-4 py-2.5 text-xs font-bold text-danger">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Round unavailable</span>
          </div>
        )
      ) : (
        <div className="inline-flex items-center gap-2 rounded-sm border border-surface-inverse-border bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-surface-inverse-muted">
          <Clock className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
          <span>Awaiting cycle start</span>
        </div>
      )}
    </div>
  );
}
