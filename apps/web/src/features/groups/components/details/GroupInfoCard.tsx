import { Info } from "lucide-react";
import {
  BILLING_CYCLE_LABELS,
  PAYOUT_SEQUENCE_LABELS,
} from "@siklo/shared-schemas";
import type { GroupInfoCardProps } from "../../types/group.types";
import GroupInfoRulesSection from "./elements/GroupInfoRulesSection";
import GroupInfoPaymentSection from "./elements/GroupInfoPaymentSection";
import GroupInfoOrganizerSection from "./elements/GroupInfoOrganizerSection";

export default function GroupInfoCard({
  groupName,
  startDate,
  endDate,
  totalDays,
  billingCycle,
  payoutSequence,
  organizerId,
  organizerName,
  organizerContact,
  isOrganizer = false,
  hasStarted = false,
  onStartCycle,
  isStarting = false,
  hasMinimumMembersToStart = false,
  hasSparseFreeChoosingSlots = false,
  onDeleteGroup,
  isDeleting = false,
  memberships,
  membershipsCount = 0,
  isCycleDone = false,
  allowedMethods = ["E_WALLET", "BANK_TRANSFER", "CASH"],
  paymentDetails,
  gracePeriodDays = 0,
  latePenaltyAmount = 0,
}: GroupInfoCardProps) {
  const billingLabel =
    BILLING_CYCLE_LABELS[billingCycle as keyof typeof BILLING_CYCLE_LABELS] ||
    billingCycle;
  const sequenceLabel =
    PAYOUT_SEQUENCE_LABELS[payoutSequence as keyof typeof PAYOUT_SEQUENCE_LABELS] ||
    payoutSequence;
  const isOnlyOrganizerLeft = memberships
    ? memberships.every((member) => member.userId === organizerId)
    : membershipsCount <= 1;

  return (
    <section className="space-y-4 rounded-sm border border-neutral-border bg-card p-5 sm:p-6">
      <h2 className="siklo-display flex items-center gap-2 border-b border-neutral-border/80 pb-3.5 text-base text-foreground">
        <Info className="h-4 w-4 text-neutral-subtext" /> Group Details & Rules
      </h2>

      <div className="space-y-3 text-xs sm:text-sm">
        <GroupInfoRulesSection
          startDate={startDate}
          endDate={endDate}
          totalDays={totalDays}
          billingLabel={billingLabel}
          sequenceLabel={sequenceLabel}
          gracePeriodDays={gracePeriodDays}
          latePenaltyAmount={latePenaltyAmount}
        />

        <GroupInfoPaymentSection
          allowedMethods={allowedMethods}
          paymentDetails={paymentDetails}
        />

        <GroupInfoOrganizerSection
          organizerName={organizerName}
          organizerContact={organizerContact}
          isCycleDone={isCycleDone}
          isOrganizer={isOrganizer}
          hasStarted={hasStarted}
          hasMinimumMembersToStart={hasMinimumMembersToStart}
          hasSparseFreeChoosingSlots={hasSparseFreeChoosingSlots}
          isOnlyOrganizerLeft={isOnlyOrganizerLeft}
          isStarting={isStarting}
          isDeleting={isDeleting}
          groupName={groupName}
          onStartCycle={onStartCycle}
          onDeleteGroup={onDeleteGroup}
        />
      </div>
    </section>
  );
}
