import { computeGroupCompletion } from "@siklo/shared-schemas";
import { Membership, PaymentRecord, GroupRound } from "../types/group.types";

export interface GroupTurnStateResult {
  paidUserIdsByTurn: Record<string, Set<string>>;
  pendingUserIdsByTurn: Record<string, Set<string>>;
  rejectedUserIdsByTurn: Record<string, Set<string>>;
  paidOrganizerFeeUserIds: Set<string>;
  readyForPayoutTurns: Set<string>;
  disbursedTurns: Set<string>;
  confirmedTurns: Set<string>;
  completedDisbursementDates: Record<string, Date>;
  currentCycle: number;
  currentTurn: number;
  isCycleDone: boolean;
}

export function calculateGroupTurnState(
  memberships: Membership[] = [],
  rounds: GroupRound[] = [],
  payments: PaymentRecord[] = [],
  cycleDuration: number = 1,
  hasStarted: boolean = false,
  organizerId?: string,
  organizerFeeAmount: number = 0,
): GroupTurnStateResult {
  const sortedMemberships = [...memberships].sort(
    (a, b) => a.position - b.position,
  );
  const totalMembers = sortedMemberships.length;
  const paidMap: Record<string, Set<string>> = {};
  const pendingMap: Record<string, Set<string>> = {};
  const rejectedMap: Record<string, Set<string>> = {};
  const paidOrganizerFeeUserIds = new Set<string>();
  const disbursedSet = new Set<string>();
  const confirmedSet = new Set<string>();
  const disbursementDates: Record<string, Date> = {};

  for (let c = 1; c <= cycleDuration; c++) {
    for (let t = 1; t <= Math.max(totalMembers, 1); t++) {
      paidMap[`${c}-${t}`] = new Set<string>();
      pendingMap[`${c}-${t}`] = new Set<string>();
      rejectedMap[`${c}-${t}`] = new Set<string>();
    }
  }

  if (rounds && rounds.length > 0) {
    rounds.forEach((rnd) => {
      const key = `${rnd.cycleNumber}-${rnd.roundNumber}`;
      if (!paidMap[key]) paidMap[key] = new Set<string>();
      if (!pendingMap[key]) pendingMap[key] = new Set<string>();
      if (!rejectedMap[key]) rejectedMap[key] = new Set<string>();

      if (rnd.payments) {
        rnd.payments.forEach((p) => {
          if (!p.userId) return;
          if (p.status === "VERIFIED") {
            paidMap[key].add(p.userId);
            if (
              organizerFeeAmount > 0
                ? (p.organizerFeeAmount || 0) >= organizerFeeAmount
                : (p.organizerFeeAmount || 0) > 0
            ) {
              paidOrganizerFeeUserIds.add(p.userId);
            }
          } else if (p.status === "PENDING") {
            pendingMap[key].add(p.userId);
          } else if (p.status === "REJECTED") {
            rejectedMap[key].add(p.userId);
          }
        });
      }

      if (rnd.status === "RECEIVED") {
        disbursedSet.add(key);
        confirmedSet.add(key);
        if (rnd.targetDate) {
          disbursementDates[key] = new Date(rnd.targetDate);
        }
      } else if (rnd.status === "DISBURSED") {
        disbursedSet.add(key);
        if (rnd.targetDate) {
          disbursementDates[key] = new Date(rnd.targetDate);
        }
      }
    });
  }

  if (payments && payments.length > 0) {
    payments.forEach((p) => {
      if (!p.userId) return;
      const matchedRound = rounds?.find((r) => r.id === p.roundId);
      if (rounds && rounds.length > 0 && !matchedRound) return;
      const cycleNum = matchedRound ? matchedRound.cycleNumber : 1;
      const turnNum = matchedRound ? matchedRound.roundNumber : 1;
      const key = `${cycleNum}-${turnNum}`;

      if (!paidMap[key]) paidMap[key] = new Set<string>();
      if (!pendingMap[key]) pendingMap[key] = new Set<string>();
      if (!rejectedMap[key]) rejectedMap[key] = new Set<string>();

      if (p.status === "VERIFIED") {
        paidMap[key].add(p.userId);
        if (
          organizerFeeAmount > 0
            ? (p.organizerFeeAmount || 0) >= organizerFeeAmount
            : (p.organizerFeeAmount || 0) > 0
        ) {
          paidOrganizerFeeUserIds.add(p.userId);
        }
      } else if (p.status === "PENDING") {
        pendingMap[key].add(p.userId);
      } else if (p.status === "REJECTED") {
        rejectedMap[key].add(p.userId);
      }
    });
  }

  const readyForPayoutSet = new Set<string>();
  let activeCycle = 1;
  let activeTurn = 1;
  const seenPaymentIds = new Set<string>();
  const combinedPayments: PaymentRecord[] = [];
  for (const payment of payments ?? []) {
    if (payment.id) {
      if (seenPaymentIds.has(payment.id)) continue;
      seenPaymentIds.add(payment.id);
    }
    combinedPayments.push(payment);
  }
  for (const rnd of rounds ?? []) {
    for (const payment of rnd.payments ?? []) {
      if (payment.id) {
        if (seenPaymentIds.has(payment.id)) continue;
        seenPaymentIds.add(payment.id);
      }
      combinedPayments.push(payment);
    }
  }

  const allFinished = computeGroupCompletion({
    startDate: hasStarted ? "1970-01-01T00:00:00.000Z" : null,
    organizerId,
    organizerFeeAmount,
    memberships,
    cycleDuration,
    payments: combinedPayments,
    rounds,
  }).isComplete;

  if (totalMembers > 0) {
    for (let c = 1; c <= cycleDuration; c++) {
      for (let t = 1; t <= totalMembers; t++) {
        const key = `${c}-${t}`;
        if (
          (paidMap[key]?.size ?? 0) >= totalMembers &&
          !disbursedSet.has(key) &&
          !confirmedSet.has(key)
        ) {
          readyForPayoutSet.add(key);
        }
      }
    }

    let foundCycle: number | null = null;
    for (let c = 1; c <= cycleDuration && foundCycle === null; c++) {
      for (let t = 1; t <= totalMembers; t++) {
        const key = `${c}-${t}`;
        if (
          (paidMap[key]?.size ?? 0) < totalMembers ||
          !confirmedSet.has(key)
        ) {
          foundCycle = c;
          break;
        }
      }
    }

    if (foundCycle !== null) {
      activeCycle = foundCycle;
      let foundCollectionTurn: number | null = null;
      let foundUnconfirmedTurn: number | null = null;

      for (let t = 1; t <= totalMembers; t++) {
        const key = `${activeCycle}-${t}`;
        if (
          foundCollectionTurn === null &&
          (paidMap[key]?.size ?? 0) < totalMembers
        ) {
          foundCollectionTurn = t;
        }
        if (foundUnconfirmedTurn === null && !confirmedSet.has(key)) {
          foundUnconfirmedTurn = t;
        }
      }

      activeTurn = foundCollectionTurn ?? foundUnconfirmedTurn ?? 1;
    } else {
      activeCycle = cycleDuration;
      activeTurn = totalMembers;
    }
  }

  return {
    paidUserIdsByTurn: paidMap,
    pendingUserIdsByTurn: pendingMap,
    rejectedUserIdsByTurn: rejectedMap,
    paidOrganizerFeeUserIds,
    readyForPayoutTurns: readyForPayoutSet,
    disbursedTurns: disbursedSet,
    confirmedTurns: confirmedSet,
    completedDisbursementDates: disbursementDates,
    currentCycle: activeCycle,
    currentTurn: activeTurn,
    isCycleDone: allFinished,
  };
}
