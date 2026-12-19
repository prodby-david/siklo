import {
  BILLING_CYCLE_DAYS,
  calculateRoundTargetDate,
  type BillingCycle,
} from "@siklo/shared-schemas";

export function getPayoutDate(
  startDate: string | Date | null | undefined,
  position: number,
  billingCycle: string,
  completedDisbursements?: Record<string, Date | string>,
  cycleNumber: number = 1,
  totalTurnsInCycle?: number,
): Date | null {
  if (!startDate) return null;

  const key = `${cycleNumber}-${position}`;
  if (completedDisbursements && completedDisbursements[key]) {
    return new Date(completedDisbursements[key]);
  }

  const normalizedBillingCycle = (
    billingCycle in BILLING_CYCLE_DAYS ? billingCycle : "MONTHLY"
  ) as BillingCycle;

  if (completedDisbursements) {
    let latestCompletedTurn = 0;
    for (let p = position - 1; p >= 1; p--) {
      if (completedDisbursements[`${cycleNumber}-${p}`]) {
        latestCompletedTurn = p;
        break;
      }
    }

    if (latestCompletedTurn > 0) {
      const baseDate = new Date(
        completedDisbursements[`${cycleNumber}-${latestCompletedTurn}`],
      );
      const turnsDiff = position - latestCompletedTurn;
      return calculateRoundTargetDate(
        baseDate,
        turnsDiff,
        normalizedBillingCycle,
      );
    }
  }

  const turnsPerCycle =
    totalTurnsInCycle && totalTurnsInCycle > 0 ? totalTurnsInCycle : position;
  const step = (cycleNumber - 1) * turnsPerCycle + position;
  return calculateRoundTargetDate(startDate, step, normalizedBillingCycle);
}

export function calculateCycleDetails(
  contributionAmount: number | string,
  maxMembers: number | string,
  cycleDuration: number | string,
  billingCycle: string,
) {
  const parsedContrib = Number(contributionAmount);
  const parsedMembers = Number(maxMembers);
  const parsedDuration = Number(cycleDuration);

  const contribution = Number.isFinite(parsedContrib) ? parsedContrib : 0;
  const members = Number.isFinite(parsedMembers) ? parsedMembers : 0;
  const duration = Number.isFinite(parsedDuration) ? parsedDuration : 0;

  const totalPayout = contribution * members;
  const totalRounds = members * duration;
  const daysPerCycle =
    BILLING_CYCLE_DAYS[billingCycle as keyof typeof BILLING_CYCLE_DAYS] || 30;
  const totalDays = totalRounds * daysPerCycle;

  return {
    totalPayout: Number.isFinite(totalPayout) ? totalPayout : 0,
    totalRounds: Number.isFinite(totalRounds) ? totalRounds : 0,
    totalDays: Number.isFinite(totalDays) ? totalDays : 0,
  };
}

export interface GroupTimelineInput {
  contributionAmount: number;
  maxMembers: number;
  cycleDuration: number;
  billingCycle: string;
  startDate?: string | Date | null;
}

export function calculateGroupTimeline({
  contributionAmount,
  maxMembers,
  cycleDuration,
  billingCycle,
  startDate,
}: GroupTimelineInput) {
  const details = calculateCycleDetails(
    contributionAmount,
    maxMembers,
    cycleDuration,
    billingCycle,
  );

  const start = startDate ? new Date(startDate) : null;
  const end = start
    ? new Date(start.getTime() + details.totalDays * 24 * 60 * 60 * 1000)
    : null;

  return {
    ...details,
    endDate: end,
  };
}
