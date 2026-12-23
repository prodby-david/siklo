"use client";

import { toast } from "sonner";
import { useDisbursePayout } from "@/features/payments/hooks/useDisbursePayout";
import { useConfirmPayoutReceipt } from "@/features/payments/hooks/useConfirmPayoutReceipt";
import { getApiErrorMessage } from "@/shared/utils/error.helper";
import { useSelectSlot } from "./useSelectSlot";
import { useRemoveMember } from "./useRemoveMember";
import { useGroupTurnShowcaseState } from "./useGroupTurnShowcaseState";
import { getPayoutDate } from "../utils/groupCalculations";
import type { GroupRound, Membership, PaymentRecord } from "../types/group.types";
import type { DisbursePayoutPayload } from "../types/showcase.types";
import type { GroupTurnStateResult } from "../utils/groupTurnCalculator";

interface UseGroupTurnShowcaseControllerParams {
  groupId: string;
  organizerId?: string;
  startDate?: string | Date | null;
  maxMembers: number;
  contributionAmount: number | string;
  billingCycle: string;
  cycleDuration: number;
  memberships: Membership[];
  hasStarted?: boolean;
  currentUserId?: string;
  payments?: PaymentRecord[];
  rounds?: GroupRound[];
  organizerFeeAmount?: number;
  turnState?: GroupTurnStateResult;
}

export function useGroupTurnShowcaseController({
  groupId,
  organizerId = "",
  startDate,
  maxMembers,
  contributionAmount,
  billingCycle,
  cycleDuration,
  memberships,
  hasStarted = false,
  currentUserId,
  payments = [],
  rounds = [],
  organizerFeeAmount = 0,
  turnState,
}: UseGroupTurnShowcaseControllerParams) {
  const { mutateAsync: selectSlot, isPending: isSelectingSlot } =
    useSelectSlot(groupId);
  const { mutateAsync: removeMember, isPending: isRemovingMember } =
    useRemoveMember(groupId);
  const { disburse, isDisbursing: isDisbursingPayout } =
    useDisbursePayout(groupId);
  const { confirmReceipt, isConfirmingReceipt: isConfirmingPayoutReceipt } =
    useConfirmPayoutReceipt(groupId);

  const {
    selectedTurn,
    setSelectedTurn,
    paidUserIdsByTurn,
    pendingUserIdsByTurn,
    rejectedUserIdsByTurn,
    paidOrganizerFeeUserIds,
    readyForPayoutTurns,
    disbursedTurns,
    confirmedTurns,
    completedDisbursementDates,
    currentCycle,
    currentTurn,
    isCycleDone,
  } = useGroupTurnShowcaseState(
    memberships,
    organizerId || "",
    startDate,
    cycleDuration,
    payments,
    rounds,
    organizerFeeAmount,
    currentUserId,
    turnState,
  );

  const sortedMemberships = [...memberships].sort(
    (a, b) => a.position - b.position,
  );

  const activeMemberCount =
    hasStarted && sortedMemberships.length > 0
      ? sortedMemberships.length
      : maxMembers;

  const currentTurnKey = `${currentCycle}-${selectedTurn}`;
  const isRoundAllContributionsPaid =
    sortedMemberships.length > 0 &&
    (paidUserIdsByTurn[currentTurnKey]?.size || 0) >= sortedMemberships.length;

  const matchedRound = rounds.find(
    (r) => r.cycleNumber === currentCycle && r.roundNumber === selectedTurn,
  );
  const isSelectedTurnReceived =
    matchedRound?.status === "RECEIVED" ||
    confirmedTurns.has(currentTurnKey);
  const isSelectedTurnDisbursed =
    !isSelectedTurnReceived &&
    (matchedRound?.status === "DISBURSED" ||
      disbursedTurns.has(currentTurnKey));
  const isRoundDisbursed =
    isSelectedTurnDisbursed || isSelectedTurnReceived;
  const isRoundConfirmed = isSelectedTurnReceived;

  const selectedMembership = sortedMemberships.find(
    (m) => m.position === selectedTurn,
  );
  const selectedMemberName = selectedMembership?.user?.name || "Available Slot";
  const selectedMemberUserId = selectedMembership?.userId;
  const currentActiveTurnKey = `${currentCycle}-${currentTurn}`;
  const activePaidUserIds = paidUserIdsByTurn[currentActiveTurnKey];
  const activePendingUserIds = pendingUserIdsByTurn[currentActiveTurnKey];
  const activeRejectedUserIds = rejectedUserIdsByTurn[currentActiveTurnKey];
  const isSelectedPaid = selectedMemberUserId
    ? Boolean(activePaidUserIds?.has(selectedMemberUserId))
    : false;
  const isSelectedPending = selectedMemberUserId
    ? Boolean(activePendingUserIds?.has(selectedMemberUserId))
    : false;
  const isSelectedRejected = selectedMemberUserId
    ? Boolean(activeRejectedUserIds?.has(selectedMemberUserId))
    : false;

  const calculatedPayoutDate = matchedRound?.targetDate
    ? new Date(matchedRound.targetDate)
    : getPayoutDate(
        startDate,
        selectedTurn,
        billingCycle,
        completedDisbursementDates,
        currentCycle,
        activeMemberCount,
      );

  const totalPayoutNum = (Number(contributionAmount) || 0) * activeMemberCount;

  const handleDisbursePayout = async (data: DisbursePayoutPayload) => {
    if (!matchedRound) return;
    try {
      await disburse({
        roundId: matchedRound.id,
        paymentMethod: data.paymentMethod,
        referenceNumber: data.referenceNumber || undefined,
        proofUrl: data.proofUrl || undefined,
      });
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to disburse payout"));
      throw error;
    }
  };

  const handleConfirmPayoutReceipt = async (data: { notes?: string }) => {
    if (!matchedRound) return;
    try {
      await confirmReceipt({
        roundId: matchedRound.id,
        notes: data.notes,
      });
    } catch (error: unknown) {
      toast.error(
        getApiErrorMessage(error, "Failed to confirm payout receipt"),
      );
      throw error;
    }
  };

  const handleSelectSlot = async (position: number) => {
    try {
      await selectSlot(position);
      toast.success(`Slot #${position} selected!`);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to select slot"));
    }
  };

  const handleRemoveMember = async (memberUserId: string) => {
    try {
      await removeMember(memberUserId);
      toast.success("Member removed from group");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to remove member"));
    }
  };

  const hasSelectedMemberPaidOrganizerFee = selectedMemberUserId
    ? paidOrganizerFeeUserIds.has(selectedMemberUserId)
    : false;
  const hasCurrentMemberPaidOrganizerFee = currentUserId
    ? paidOrganizerFeeUserIds.has(currentUserId)
    : false;

  return {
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
  };
}
