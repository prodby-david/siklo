import {
  UserCheck,
  Clock,
  HandCoins,
  UserX,
  Crown,
  CheckCircle2,
} from "lucide-react";
import type { TurnDetailBeneficiaryProps } from "@/features/groups/types/showcase.types";
import UserAvatar from "@/shared/components/avatar/UserAvatar";

export default function TurnDetailBeneficiary({
  selectedMemberName,
  avatarUrl,
  selectedMembership,
  isSlotOrganizer,
  isUserSlotOwner,
  isRemovableMember,
  isRemovingMember,
  feeAmount,
  hasSelectedMemberPaidOrganizerFee,
  selectedTurn,
  onRemoveMember,
}: TurnDetailBeneficiaryProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        {selectedMembership ? (
          <UserAvatar
            src={avatarUrl}
            name={selectedMemberName}
            seed={selectedMembership.userId || selectedMemberName}
            size="lg"
            className="border border-brand-accent/35"
          />
        ) : (
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-sm border border-brand-accent/30 bg-brand-accent-soft text-brand-accent">
            <HandCoins className="h-6 w-6" />
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="siklo-display truncate text-xl text-foreground sm:text-2xl">
            {selectedMemberName}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {isSlotOrganizer ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-brand-gold-soft/85 px-2.5 py-0.5 text-[11px] font-semibold text-brand-gold">
                <Crown className="h-3 w-3 text-brand-gold" /> Organizer
              </span>
            ) : selectedMembership ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-semibold text-foreground/80">
                <UserCheck className="h-3 w-3 text-brand-accent" />
                <span>Member</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-semibold text-neutral-subtext">
                <HandCoins className="h-3 w-3" /> Open Slot #{selectedTurn}
              </span>
            )}

            {selectedMembership && isUserSlotOwner && (
              <span className="rounded-sm bg-brand-accent-soft px-2 py-0.5 text-[11px] font-semibold text-brand-accent">
                You
              </span>
            )}

            {selectedMembership &&
              feeAmount > 0 &&
              (isSlotOrganizer ? (
                <span className="rounded-sm bg-surface-sunken px-2.5 py-0.5 text-[11px] font-medium text-neutral-subtext">
                  Fee Exempt
                </span>
              ) : hasSelectedMemberPaidOrganizerFee ? (
                <span className="inline-flex items-center gap-1 rounded-sm bg-success-bg/80 px-2.5 py-0.5 text-[11px] font-semibold text-success siklo-tabular">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  <span>Fee Paid (₱{feeAmount.toLocaleString()})</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-sm bg-warning-bg/80 px-2.5 py-0.5 text-[11px] font-semibold text-warning siklo-tabular">
                  <Clock className="h-3 w-3 text-warning" />
                  <span>Fee Unpaid (₱{feeAmount.toLocaleString()})</span>
                </span>
              ))}
          </div>
        </div>
      </div>

      {isRemovableMember && selectedMembership && (
        <button
          type="button"
          onClick={() => onRemoveMember?.(selectedMembership.userId)}
          disabled={isRemovingMember}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-danger-border bg-danger-bg px-3 py-1.5 text-xs font-bold text-danger transition-opacity hover:opacity-85 active:scale-98 disabled:opacity-50"
          title="Remove Member from Group"
        >
          <UserX className="h-3.5 w-3.5" />
          <span>{isRemovingMember ? "Removing..." : "Remove Member"}</span>
        </button>
      )}
    </div>
  );
}
