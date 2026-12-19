import { useState, useCallback, useMemo } from "react";
import { Membership, PaymentRecord, GroupRound } from "../types/group.types";
import {
  calculateGroupTurnState,
  type GroupTurnStateResult,
} from "../utils/groupTurnCalculator";

export function useGroupTurnShowcaseState(
  memberships: Membership[] = [],
  organizerId: string,
  startDate?: string | Date | null,
  cycleDuration: number = 1,
  payments: PaymentRecord[] = [],
  rounds: GroupRound[] = [],
  organizerFeeAmount: number = 0,
  currentUserId?: string,
  precomputedTurnState?: GroupTurnStateResult,
) {
  const hasStarted = !!startDate;

  const sortedMemberships = useMemo(() => {
    return [...memberships].sort((a, b) => a.position - b.position);
  }, [memberships]);

  const {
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
  } = useMemo(() => {
    if (precomputedTurnState) {
      return precomputedTurnState;
    }

    return calculateGroupTurnState(
      memberships,
      rounds,
      payments,
      cycleDuration,
      hasStarted,
      organizerId,
      organizerFeeAmount,
    );
  }, [
    precomputedTurnState,
    payments,
    rounds,
    memberships,
    cycleDuration,
    hasStarted,
    organizerId,
    organizerFeeAmount,
  ]);

  const defaultTurn = useMemo(() => {
    if (!hasStarted || isCycleDone) {
      return currentTurn;
    }

    if (currentUserId) {
      const disbursedForUser = [...rounds]
        .filter(
          (r) =>
            r.cycleNumber === currentCycle &&
            r.status === "DISBURSED" &&
            r.recipientId === currentUserId,
        )
        .sort((a, b) => a.roundNumber - b.roundNumber);

      if (disbursedForUser.length > 0) {
        return disbursedForUser[0].roundNumber;
      }

      if (currentUserId === organizerId) {
        for (let t = 1; t <= sortedMemberships.length; t++) {
          if (readyForPayoutTurns.has(`${currentCycle}-${t}`)) {
            return t;
          }
        }
      }
    }

    return currentTurn;
  }, [
    hasStarted,
    isCycleDone,
    currentTurn,
    currentCycle,
    currentUserId,
    organizerId,
    rounds,
    sortedMemberships.length,
    readyForPayoutTurns,
  ]);

  const [selectedTurnOverride, setSelectedTurnOverride] = useState<
    number | null
  >(null);
  const selectedTurn = selectedTurnOverride ?? defaultTurn;

  const activeKey = `${currentCycle}-${selectedTurn}`;

  const paidMemberUserIds = useMemo(() => {
    return paidUserIdsByTurn[activeKey] || new Set<string>();
  }, [paidUserIdsByTurn, activeKey]);

  const pendingMemberUserIds = useMemo(() => {
    return pendingUserIdsByTurn[activeKey] || new Set<string>();
  }, [pendingUserIdsByTurn, activeKey]);

  const rejectedMemberUserIds = useMemo(() => {
    return rejectedUserIdsByTurn[activeKey] || new Set<string>();
  }, [rejectedUserIdsByTurn, activeKey]);

  const handleSelectTurn = useCallback((turn: number) => {
    setSelectedTurnOverride(turn);
  }, []);

  return {
    selectedTurn,
    setSelectedTurn: handleSelectTurn,
    currentCycle,
    currentTurn,
    paidMemberUserIds,
    pendingMemberUserIds,
    rejectedMemberUserIds,
    paidUserIdsByTurn,
    pendingUserIdsByTurn,
    rejectedUserIdsByTurn,
    paidOrganizerFeeUserIds,
    readyForPayoutTurns,
    disbursedTurns,
    confirmedTurns,
    completedDisbursementDates,
    sortedMemberships,
    isCycleDone,
  };
}
