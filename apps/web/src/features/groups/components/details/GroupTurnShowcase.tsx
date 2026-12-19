"use client";

import GroupTurnShowcaseHeader from "./showcase/elements/GroupTurnShowcaseHeader";
import TurnDetailPanel from "./showcase/TurnDetailPanel";
import TurnQueue from "./showcase/TurnQueue";
import OrganizerInviteSection from "@/features/invite/components/OrganizerInviteSection";
import type { GroupTurnShowcaseProps } from "../../types/showcase.types";
import { useGroupTurnShowcaseController } from "../../hooks/useGroupTurnShowcaseController";

export default function GroupTurnShowcase({
  group,
  isOrganizer,
  hasStarted = false,
  currentUserId,
  currentUserAvatarUrl,
  turnState,
}: GroupTurnShowcaseProps) {
  const {
    id: groupId,
    organizerId = "",
    startDate,
    maxMembers,
    contributionAmount,
    billingCycle,
    cycleDuration,
    payoutSequence,
    memberships,
    payments = [],
    rounds = [],
    allowedPaymentMethods,
    paymentDetails,
    gracePeriodDays,
    latePenaltyAmount,
    organizerFeeAmount = 0,
    isOrganizerParticipating,
    inviteCode,
  } = group;

  const {
    selectedTurn,
    setSelectedTurn,
    sortedMemberships,
    selectedMembership,
    selectedMemberName,
    calculatedPayoutDate,
    totalPayoutNum,
    isRoundAllContributionsPaid,
    isRoundDisbursed,
    isRoundConfirmed,
    isSelectedTurnReceived,
    isSelectedTurnDisbursed,
    isSelectedPaid,
    isSelectedPending,
    isSelectedRejected,
    hasSelectedMemberPaidOrganizerFee,
    hasCurrentMemberPaidOrganizerFee,
    completedDisbursementDates,
    readyForPayoutTurns,
    confirmedTurns,
    disbursedTurns,
    activePaidUserIds,
    activePendingUserIds,
    activeRejectedUserIds,
    currentCycle,
    currentTurn,
    isCycleDone,
    isSelectingSlot,
    isRemovingMember,
    isDisbursingPayout,
    isConfirmingPayoutReceipt,
    handleDisbursePayout,
    handleConfirmPayoutReceipt,
    handleSelectSlot,
    handleRemoveMember,
  } = useGroupTurnShowcaseController({
    groupId,
    organizerId,
    startDate,
    maxMembers,
    contributionAmount,
    billingCycle,
    cycleDuration,
    memberships,
    hasStarted,
    currentUserId,
    payments,
    rounds,
    organizerFeeAmount,
    turnState,
  });

  const activeMemberCount =
    hasStarted && sortedMemberships.length > 0
      ? sortedMemberships.length
      : maxMembers;

  return (
    <div className="relative w-full space-y-5 overflow-hidden rounded-sm border border-neutral-border bg-card p-5 sm:p-6">
      <GroupTurnShowcaseHeader
        payoutSequence={payoutSequence}
        groupId={groupId}
        isOrganizer={isOrganizer}
        hasStarted={hasStarted}
        isCycleDone={isCycleDone}
        currentCycle={currentCycle}
        cycleDuration={cycleDuration}
        totalPayoutNum={totalPayoutNum}
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <TurnQueue
          memberships={sortedMemberships}
          rounds={rounds}
          maxMembers={maxMembers}
          selectedTurn={selectedTurn}
          currentCycle={currentCycle}
          currentTurn={currentTurn}
          hasStarted={hasStarted}
          isCycleDone={isCycleDone}
          startDate={startDate}
          billingCycle={billingCycle}
          completedDisbursementDates={completedDisbursementDates}
          readyForPayoutTurns={readyForPayoutTurns}
          confirmedTurns={confirmedTurns}
          disbursedTurns={disbursedTurns}
          activePaidUserIds={activePaidUserIds}
          activePendingUserIds={activePendingUserIds}
          activeRejectedUserIds={activeRejectedUserIds}
          organizerId={organizerId}
          onSelectTurn={setSelectedTurn}
        />

        <div className="flex min-w-0 flex-col gap-5 xl:col-span-7">
          <TurnDetailPanel
            selectedTurn={selectedTurn}
            selectedMemberName={selectedMemberName}
            selectedMembership={selectedMembership}
            isSelectedPaid={isSelectedPaid}
            isSelectedPending={isSelectedPending}
            isSelectedRejected={isSelectedRejected}
            isSelectedTurnReceived={Boolean(isSelectedTurnReceived)}
            isSelectedTurnDisbursed={Boolean(isSelectedTurnDisbursed)}
            calculatedPayoutDate={calculatedPayoutDate}
            group={{
              id: groupId,
              contributionAmount,
              maxMembers,
              cycleDuration,
              activeMemberCount,
              billingCycle,
              startDate,
              payoutSequence,
              organizerId,
              isOrganizerParticipating,
              allowedPaymentMethods,
              paymentDetails,
              gracePeriodDays,
              latePenaltyAmount,
              organizerFeeAmount,
              rounds,
              payments,
              memberships: sortedMemberships,
            }}
            isOrganizer={isOrganizer}
            isCurrentTurn={selectedTurn === currentTurn}
            isCycleDone={isCycleDone}
            currentCycle={currentCycle}
            currentTurn={currentTurn}
            hasStarted={hasStarted}
            currentUserId={currentUserId}
            currentUserAvatarUrl={currentUserAvatarUrl}
            hasSelectedMemberPaidOrganizerFee={hasSelectedMemberPaidOrganizerFee}
            hasCurrentMemberPaidOrganizerFee={hasCurrentMemberPaidOrganizerFee}
            onSelectSlot={handleSelectSlot}
            isSelectingSlot={isSelectingSlot}
            onRemoveMember={handleRemoveMember}
            isRemovingMember={isRemovingMember}
            isRoundAllContributionsPaid={isRoundAllContributionsPaid}
            isRoundDisbursed={isRoundDisbursed}
            isRoundConfirmed={isRoundConfirmed}
            onDisbursePayout={handleDisbursePayout}
            isDisbursingPayout={isDisbursingPayout}
            onConfirmPayoutReceipt={handleConfirmPayoutReceipt}
            isConfirmingPayoutReceipt={isConfirmingPayoutReceipt}
          />

          {!hasStarted && (
            <OrganizerInviteSection
              groupId={groupId}
              inviteCode={inviteCode}
              maxMembers={maxMembers}
              membershipsCount={sortedMemberships.length}
              isOrganizer={isOrganizer}
            />
          )}
        </div>
      </div>
    </div>
  );
}
