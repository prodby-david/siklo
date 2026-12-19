import { calculateGroupTurnState } from "@/features/groups/utils/groupTurnCalculator";
import { getPayoutDate } from "@/features/groups/utils/groupCalculations";
import {
  calculateEffectiveDeadline,
  calculateDaysOverdue,
} from "@/features/payments/utils/payment.helper";
import { Group } from "@/features/groups/types/group.types";
import {
  ActionAlertItem,
  RotationAgendaItem,
  SaverHealthStats,
  DashboardActivityItem,
  ContributionDueStatus,
  OrganizerTaskItem,
} from "../types/dashboard.types";

export function deriveDashboardInsights(
  groups: Group[],
  currentUserId: string,
): {
  alerts: ActionAlertItem[];
  agenda: RotationAgendaItem[];
  healthStats: SaverHealthStats;
  activities: DashboardActivityItem[];
} {
  const alerts: ActionAlertItem[] = [];
  const agenda: RotationAgendaItem[] = [];
  const activities: DashboardActivityItem[] = [];

  let totalSavingsCollected = 0;
  let totalContributionsPaid = 0;
  let activeCyclesCount = 0;
  let completedCyclesCount = 0;

  for (const group of groups) {
    const hasStarted = Boolean(group.startDate);
    const memberships = group.memberships || [];
    const activeMemberCount = hasStarted
      ? memberships.length
      : group.maxMembers;
    const rounds = group.rounds || [];
    const payments = group.payments || [];
    const groupActivities = group.activities || [];

    const userMembership = memberships.find((m) => m.userId === currentUserId);
    const userPosition = userMembership?.position;

    const state = calculateGroupTurnState(
      memberships,
      rounds,
      payments,
      group.cycleDuration || 1,
      hasStarted,
      group.organizerId,
      group.organizerFeeAmount || 0,
    );
    const isCycleDone = Boolean(group.isCycleDone) || state.isCycleDone;

    if (isCycleDone) {
      completedCyclesCount += 1;
    } else if (hasStarted) {
      activeCyclesCount += 1;
    }

    if (rounds.length > 0 && userPosition) {
      for (const round of rounds) {
        const isRecipient = round.recipientId
          ? round.recipientId === currentUserId
          : round.roundNumber === userPosition;
        if (
          isRecipient &&
          (round.status === "DISBURSED" || round.status === "RECEIVED")
        ) {
          totalSavingsCollected += group.contributionAmount * activeMemberCount;
        }
      }
    }

    if (payments.length > 0) {
      const userPayments = payments.filter((p) => p.userId === currentUserId);
      for (const p of userPayments) {
        if (p.status === "VERIFIED") {
          totalContributionsPaid +=
            Number(p.totalAmount || p.baseAmount) || group.contributionAmount;
        }
      }
    }

    for (const act of groupActivities) {
      const actUpper = act.activity.toUpperCase();
      const type: "PAYMENT" | "ANNOUNCEMENT" | "CYCLE" | "JOIN" =
        actUpper.includes("PAYMENT")
          ? "PAYMENT"
          : actUpper.includes("ANNOUNCEMENT")
            ? "ANNOUNCEMENT"
            : actUpper.includes("JOIN") || actUpper.includes("MEMBER")
              ? "JOIN"
              : "CYCLE";

      activities.push({
        id: act.id,
        groupId: group.id,
        groupName: group.name,
        text: act.description || act.activity.replace(/_/g, " "),
        date: new Date(act.createdAt),
        type,
      });
    }

    if (hasStarted && !isCycleDone && userMembership && userPosition) {
      const activeTurn = state.currentTurn;
      const activeCycle = state.currentCycle;
      const turnKey = `${activeCycle}-${activeTurn}`;

      const activeRound = rounds.find(
        (r) => r.cycleNumber === activeCycle && r.roundNumber === activeTurn,
      );
      const isUserPayoutTurn = activeRound?.recipientId
        ? activeRound.recipientId === currentUserId
        : userPosition === activeTurn;
      const isPaidForCurrentTurn = Boolean(
        state.paidUserIdsByTurn[turnKey]?.has(currentUserId),
      );
      const isPendingForCurrentTurn = Boolean(
        state.pendingUserIdsByTurn[turnKey]?.has(currentUserId),
      );

      const targetDate = activeRound?.targetDate
        ? new Date(activeRound.targetDate)
        : getPayoutDate(
            group.startDate,
            activeTurn,
            group.billingCycle,
            state.completedDisbursementDates,
            activeCycle,
            activeMemberCount,
          );

      if (isUserPayoutTurn) {
        const poolAmount = group.contributionAmount * activeMemberCount;
        agenda.push({
          id: `${group.id}-${turnKey}-payout`,
          groupId: group.id,
          groupName: group.name,
          type: "PAYOUT_SCHEDULED",
          amount: poolAmount,
          targetDate,
          turnNumber: activeTurn,
          maxMembers: activeMemberCount,
          status:
            activeRound?.status === "DISBURSED"
              ? "DISBURSED"
              : isPaidForCurrentTurn
                ? "VERIFIED"
                : "PENDING",
          billingCycle: group.billingCycle,
          isCurrentUserTurn: true,
        });
      } else {
        agenda.push({
          id: `${group.id}-${turnKey}-contrib`,
          groupId: group.id,
          groupName: group.name,
          type: "CONTRIBUTION_DUE",
          amount: group.contributionAmount,
          targetDate,
          turnNumber: activeTurn,
          maxMembers: activeMemberCount,
          status: isPaidForCurrentTurn
            ? "PAID"
            : isPendingForCurrentTurn
              ? "AWAITING_REVIEW"
              : "PENDING",
          billingCycle: group.billingCycle,
          isCurrentUserTurn: false,
        });
      }

      const poolAmount = group.contributionAmount * activeMemberCount;
      for (const round of rounds) {
        const isRecipient = round.recipientId
          ? round.recipientId === currentUserId
          : round.roundNumber === userPosition;
        if (isRecipient && round.status === "DISBURSED") {
          alerts.push({
            id: `payout-disbursed-${group.id}-${round.cycleNumber}-${round.roundNumber}`,
            type: "CONFIRM_PAYOUT",
            title: `Lump-Sum Payout Released for ${group.name}`,
            subtitle: `₱${poolAmount.toLocaleString()} has been sent to your preferred payment account for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}). Please confirm receipt.`,
            amount: poolAmount,
            groupId: group.id,
            groupName: group.name,
            actionUrl: `/group/${group.id}`,
            actionLabel: "Confirm Payout",
          });
        }
      }

      const isRoundOpenForPayment =
        !activeRound || activeRound.status === "PENDING";
      const effectiveDeadline = calculateEffectiveDeadline(
        targetDate,
        group.gracePeriodDays ?? 0,
      );
      const isPastDeadline = calculateDaysOverdue(effectiveDeadline) > 0;

      if (
        isRoundOpenForPayment &&
        !isPaidForCurrentTurn &&
        !isPendingForCurrentTurn &&
        isPastDeadline
      ) {
        alerts.push({
          id: `payment-due-${group.id}`,
          type: "PAYMENT_DUE",
          title: `Contribution Overdue for ${group.name}`,
          subtitle: `Turn #${activeTurn} contribution of ₱${group.contributionAmount.toLocaleString()} is past due. Please settle immediately.`,
          amount: group.contributionAmount,
          dueDate: targetDate,
          groupId: group.id,
          groupName: group.name,
          actionUrl: `/group/${group.id}`,
          actionLabel: "Pay Overdue",
        });
      }
    }
  }

  activities.sort((a, b) => b.date.getTime() - a.date.getTime());

  return {
    alerts,
    agenda,
    healthStats: {
      totalSavingsCollected,
      totalContributionsPaid,
      activeCyclesCount,
      completedCyclesCount,
    },
    activities: activities.slice(0, 8),
  };
}

export function deriveContributionDueStatus(
  dueGroup: Group | undefined,
  nearestDueDate: string | null,
  userId: string | undefined,
  nextContributionAmount: number,
): {
  paymentStatus: ContributionDueStatus;
  daysOverdue: number;
} {
  if (nextContributionAmount <= 0) {
    return { paymentStatus: "PAID", daysOverdue: 0 };
  }
  if (!dueGroup) {
    return { paymentStatus: "UPCOMING", daysOverdue: 0 };
  }
  const hasPendingPayment = dueGroup.payments?.some(
    (p) => p.userId === userId && p.status === "PENDING",
  );
  if (hasPendingPayment) {
    return { paymentStatus: "PENDING", daysOverdue: 0 };
  }
  if (!nearestDueDate) {
    return { paymentStatus: "UPCOMING", daysOverdue: 0 };
  }
  const effectiveDeadline = calculateEffectiveDeadline(
    nearestDueDate,
    dueGroup.gracePeriodDays ?? 0,
  );
  const daysOverdue = calculateDaysOverdue(effectiveDeadline);
  if (daysOverdue > 0) {
    return { paymentStatus: "DELAYED", daysOverdue };
  }
  return { paymentStatus: "UPCOMING", daysOverdue: 0 };
}

export function deriveOrganizerTasks(
  groups: Group[],
  currentUserId: string,
): OrganizerTaskItem[] {
  const tasks: OrganizerTaskItem[] = [];

  for (const group of groups) {
    if (group.organizerId !== currentUserId) continue;

    const hasStarted = Boolean(group.startDate);
    const memberships = group.memberships || [];
    const activeMemberCount = hasStarted
      ? memberships.length
      : group.maxMembers;
    const rounds = group.rounds || [];
    const payments = group.payments || [];

    const pendingPayments = payments.filter((p) => p.status === "PENDING");
    if (pendingPayments.length > 0) {
      const totalPendingAmount = pendingPayments.reduce(
        (sum, p) => sum + (Number(p.totalAmount) || Number(p.baseAmount) || 0),
        0,
      );
      tasks.push({
        id: `organizer-verify-${group.id}`,
        type: "VERIFY_PAYMENTS",
        groupId: group.id,
        groupName: group.name,
        count: pendingPayments.length,
        amount: totalPendingAmount,
        actionUrl: `/group/${group.id}`,
        actionLabel: "Review Proofs",
      });
    }

    if (hasStarted) {
      const state = calculateGroupTurnState(
        memberships,
        rounds,
        payments,
        group.cycleDuration || 1,
        hasStarted,
        group.organizerId,
        group.organizerFeeAmount || 0,
      );
      const isCycleDone = Boolean(group.isCycleDone) || state.isCycleDone;

      if (!isCycleDone && state.readyForPayoutTurns.size > 0) {
        const poolAmount = group.contributionAmount * activeMemberCount;

        for (const readyKey of state.readyForPayoutTurns) {
          const [cycleStr, turnStr] = readyKey.split("-");
          const readyCycle = Number(cycleStr);
          const readyTurn = Number(turnStr);
          const readyRound = rounds.find(
            (r) =>
              r.cycleNumber === readyCycle && r.roundNumber === readyTurn,
          );
          const recipientMembership = memberships.find((m) =>
            readyRound?.recipientId
              ? m.userId === readyRound.recipientId
              : m.position === readyTurn,
          );
          const recipientName =
            recipientMembership?.user?.name ||
            group.nextPayoutee?.name ||
            "Beneficiary";

          tasks.push({
            id: `organizer-disburse-${group.id}-${readyKey}`,
            type: "DISBURSE_PAYOUT",
            groupId: group.id,
            groupName: group.name,
            amount: poolAmount,
            turnNumber: readyTurn,
            recipientName,
            actionUrl: `/group/${group.id}`,
            actionLabel: "Disburse Payout",
          });
        }
      }
    } else if (memberships.length >= 3) {
      tasks.push({
        id: `organizer-start-${group.id}`,
        type: "START_CYCLE",
        groupId: group.id,
        groupName: group.name,
        count: memberships.length,
        actionUrl: `/group/${group.id}`,
        actionLabel: "Start Cycle",
      });
    }
  }

  return tasks;
}
