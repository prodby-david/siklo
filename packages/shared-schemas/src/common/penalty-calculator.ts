import {
  BILLING_CYCLE_DAYS,
  type BillingCycle,
} from "../enums/billing-cycle.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateEffectiveDeadline(
  targetDate: Date | string,
  gracePeriodDays: number,
): Date {
  const base = new Date(targetDate);
  const safeGraceDays = Math.max(0, gracePeriodDays);
  return new Date(
    Date.UTC(
      base.getUTCFullYear(),
      base.getUTCMonth(),
      base.getUTCDate() + safeGraceDays,
      23,
      59,
      59,
      999,
    ),
  );
}

export function calculateDaysOverdue(
  effectiveDeadline: Date,
  now: Date = new Date(),
): number {
  const currentMs = now.getTime();
  const deadlineMs = effectiveDeadline.getTime();
  if (currentMs <= deadlineMs) return 0;
  return Math.ceil((currentMs - deadlineMs) / MS_PER_DAY);
}

export function calculateRoundedLatePenalty(
  contributionAmount: number,
  latePenaltyRate: number,
  daysOverdue: number,
): number {
  if (daysOverdue <= 0 || latePenaltyRate <= 0 || contributionAmount <= 0) {
    return 0;
  }
  return Math.round(
    daysOverdue * (contributionAmount * (latePenaltyRate / 100)),
  );
}

export function calculateRoundTargetDate(
  startDate: Date | string,
  step: number,
  billingCycle: BillingCycle,
): Date {
  const intervalDays = BILLING_CYCLE_DAYS[billingCycle] || 30;
  const startMs = new Date(startDate).getTime();
  return new Date(startMs + step * intervalDays * MS_PER_DAY);
}
