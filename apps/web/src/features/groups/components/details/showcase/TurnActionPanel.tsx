"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  HandCoins,
  Hourglass,
  Lock,
  ShieldCheck,
} from "lucide-react";
import type { TurnActionPanelProps } from "@/features/groups/types/showcase.types";
import TurnActionWaitingState from "./actions/TurnActionWaitingState";
import DisbursePayoutAction from "./actions/DisbursePayoutAction";
import SubmitContributionAction from "./actions/SubmitContributionAction";
import ConfirmPayoutReceiptModal from "@/features/payments/components/modals/ConfirmPayoutReceiptModal";

export default function TurnActionPanel({
  selectedTurn,
  selectedMemberName,
  selectedMembership,
  currentRound,
  selectedRound,
  group,
  currentCycle,
  currentUserId,
  calculatedPayoutDate,
  contributionAmount,
  poolTotal,
  isOrganizer,
  isCurrentTurn,
  isCycleDone,
  hasStarted,
  isUserSlotOwner,
  isSelectedTurnReceived,
  isSelectedTurnDisbursed,
  isSelectedPaid,
  isSelectedPending,
  isSelectedRejected,
  hasCurrentMemberPaidOrganizerFee,
  isRoundAllContributionsPaid,
  isSelectingSlot,
  isDisbursingPayout,
  isConfirmingPayoutReceipt,
  onSelectSlot,
  onDisbursePayout,
  onConfirmPayoutReceipt,
  accruedPenalty = 0,
}: TurnActionPanelProps) {
  const [isConfirmReceiptModalOpen, setIsConfirmReceiptModalOpen] =
    useState(false);

  const payoutRound = selectedRound ?? currentRound;
  const isOrganizerRecipient =
    selectedMembership?.userId === group.organizerId;
  const isCurrentUserRecipient = Boolean(
    currentUserId && payoutRound?.recipientId === currentUserId,
  );

  if (isCycleDone) {
    return (
      <div className="border-t border-neutral-border/70 pt-4">
        <TurnActionWaitingState
          icon={<Lock className="h-3.5 w-3.5" />}
          message="Cycle Completed"
        />
      </div>
    );
  }

  if (!hasStarted) {
    if (group.payoutSequence !== "FREECHOOSING") {
      return (
        <div className="border-t border-neutral-border/70 pt-4">
          <TurnActionWaitingState
            icon={<Clock className="h-3.5 w-3.5" />}
            message="Awaiting organizer to start cycle"
          />
        </div>
      );
    }

    if (isUserSlotOwner) {
      return (
        <div className="border-t border-neutral-border/70 pt-4">
          <div className="flex w-full items-center justify-center gap-2 rounded-sm border border-success/25 bg-success-bg/75 py-3 text-xs font-bold text-success">
            <ShieldCheck className="h-4 w-4" />
            <span>Your Chosen Slot</span>
          </div>
        </div>
      );
    }

    if (!selectedMembership) {
      if (isOrganizer && group.isOrganizerParticipating === false) {
        return (
          <div className="border-t border-neutral-border/70 pt-4">
            <TurnActionWaitingState
              icon={<Lock className="h-3.5 w-3.5" />}
              message={`Slot #${selectedTurn} is open for members (Facilitator mode)`}
            />
          </div>
        );
      }

      return (
        <div className="border-t border-neutral-border/70 pt-4">
          <button
            type="button"
            onClick={() => onSelectSlot?.(selectedTurn)}
            disabled={isSelectingSlot}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-brand-accent text-sm font-bold text-brand-accent-foreground transition-colors hover:bg-brand-accent-hover active:scale-98 disabled:opacity-50"
          >
            <HandCoins className="h-4 w-4" />
            <span>
              {isSelectingSlot ? "Selecting..." : `Select Slot #${selectedTurn}`}
            </span>
          </button>
        </div>
      );
    }

    return (
      <div className="border-t border-neutral-border/70 pt-4">
        <TurnActionWaitingState
          icon={<Lock className="h-3.5 w-3.5" />}
          message={`Claimed by ${selectedMembership.user?.name || "Member"}`}
        />
      </div>
    );
  }

  if (isSelectedTurnReceived) {
    return null;
  }

  if (isSelectedTurnDisbursed) {
    if (
      isCurrentUserRecipient &&
      payoutRound &&
      onConfirmPayoutReceipt
    ) {
      return (
        <div className="border-t border-neutral-border/70 pt-4">
          <button
            type="button"
            onClick={() => setIsConfirmReceiptModalOpen(true)}
            disabled={isConfirmingPayoutReceipt}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-success text-sm font-extrabold text-brand-accent-foreground transition-opacity hover:opacity-90 active:scale-98 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {isOrganizerRecipient
                ? "Self-Confirm Organizer Payout"
                : "Confirm Payout Received"}
            </span>
          </button>

          <ConfirmPayoutReceiptModal
            isOpen={isConfirmReceiptModalOpen}
            onClose={() => setIsConfirmReceiptModalOpen(false)}
            groupId={group.id || payoutRound.groupId}
            roundId={payoutRound.id}
            cycleNumber={payoutRound.cycleNumber}
            turnNumber={selectedTurn}
            poolTotal={poolTotal}
            isOrganizerRecipient={isOrganizerRecipient}
            disbursementReferenceNumber={payoutRound.disbursementReferenceNumber}
            disbursementProofUrl={payoutRound.disbursementProofUrl}
            isConfirming={isConfirmingPayoutReceipt}
            onConfirmReceipt={async ({ notes }) => {
              await onConfirmPayoutReceipt({ notes });
            }}
          />
        </div>
      );
    }

    return null;
  }

  if (
    isRoundAllContributionsPaid &&
    !isSelectedTurnReceived &&
    !isSelectedTurnDisbursed
  ) {
    if (!isOrganizer) {
      return (
        <div className="border-t border-neutral-border/70 pt-4">
          <div className="flex w-full items-center justify-center gap-2 rounded-sm border border-brand-accent/20 bg-brand-accent-soft/75 px-3 py-3 text-center text-xs font-semibold text-brand-accent">
            <Hourglass className="h-4 w-4 shrink-0" />
            <span>
              All contributions collected. Awaiting payout release.
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="border-t border-neutral-border/70 pt-4">
        <DisbursePayoutAction
          group={group}
          currentRound={payoutRound}
          currentCycle={currentCycle}
          selectedMemberName={selectedMemberName}
          selectedMembership={selectedMembership}
          selectedTurn={selectedTurn}
          poolTotal={poolTotal}
          isDisbursingPayout={isDisbursingPayout}
          onDisbursePayout={onDisbursePayout}
        />
      </div>
    );
  }

  const canSubmitContribution =
    !isSelectedPaid &&
    !isSelectedPending &&
    currentRound?.status === "PENDING" &&
    (isUserSlotOwner ||
      (!isOrganizer && selectedMembership?.userId === currentUserId));

  if (!isSelectedTurnDisbursed && canSubmitContribution) {
    return (
      <div className="border-t border-neutral-border/70 pt-4">
        <SubmitContributionAction
          currentRound={currentRound}
          group={group}
          contributionAmount={contributionAmount}
          currentUserId={currentUserId}
          calculatedPayoutDate={calculatedPayoutDate}
          isSelectedRejected={isSelectedRejected}
          hasCurrentMemberPaidOrganizerFee={hasCurrentMemberPaidOrganizerFee}
          accruedPenalty={accruedPenalty}
        />
      </div>
    );
  }

  if (
    isSelectedTurnReceived ||
    !isCurrentTurn ||
    isSelectedPaid ||
    isSelectedPending ||
    isSelectedRejected
  ) {
    return null;
  }

  return (
    <div className="border-t border-neutral-border/70 pt-4">
      <TurnActionWaitingState
        icon={<Clock className="h-3.5 w-3.5" />}
        message={
          isOrganizer
            ? "Payout unlocks once all members contribute"
            : "Awaiting member contribution"
        }
      />
    </div>
  );
}
