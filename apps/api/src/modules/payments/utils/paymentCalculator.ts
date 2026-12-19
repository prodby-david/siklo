import {
  calculateEffectiveDeadline,
  calculateDaysOverdue,
  calculateRoundedLatePenalty,
} from '@siklo/shared-schemas';

export function calculatePenaltyAmount(
  now: Date,
  targetDate: Date,
  gracePeriodDays: number,
  contributionAmount: number,
  latePenaltyAmountRate: number,
): number {
  const effectiveDeadline = calculateEffectiveDeadline(
    targetDate,
    gracePeriodDays,
  );
  const daysOverdue = calculateDaysOverdue(effectiveDeadline, now);
  return calculateRoundedLatePenalty(
    contributionAmount,
    latePenaltyAmountRate,
    daysOverdue,
  );
}

export interface CalculateContributionDueInput {
  now: Date;
  targetDate: Date;
  gracePeriodDays: number;
  contributionAmount: number;
  latePenaltyAmountRate: number;
  organizerFeeAmount: number;
  isOrganizer: boolean;
  hasPaidOrganizerFee: boolean;
}

export interface ContributionDueBreakdown {
  baseAmount: number;
  penaltyAmount: number;
  organizerFeeAmount: number;
  totalAmount: number;
}

export function calculateContributionDue(
  input: CalculateContributionDueInput,
): ContributionDueBreakdown {
  const penaltyAmount = calculatePenaltyAmount(
    input.now,
    input.targetDate,
    input.gracePeriodDays,
    input.contributionAmount,
    input.latePenaltyAmountRate,
  );

  const isFeeApplicable =
    !input.isOrganizer &&
    (input.organizerFeeAmount || 0) > 0 &&
    !input.hasPaidOrganizerFee;

  const organizerFeeAmount = isFeeApplicable
    ? input.organizerFeeAmount || 0
    : 0;

  return {
    baseAmount: input.contributionAmount,
    penaltyAmount,
    organizerFeeAmount,
    totalAmount: input.contributionAmount + penaltyAmount + organizerFeeAmount,
  };
}
