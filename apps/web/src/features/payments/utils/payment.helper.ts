import {
  calculateEffectiveDeadline as sharedCalculateEffectiveDeadline,
  calculateDaysOverdue as sharedCalculateDaysOverdue,
  calculateRoundedLatePenalty,
} from "@siklo/shared-schemas";

export function calculateEffectiveDeadline(
  targetDueDate: Date | string | null | undefined,
  gracePeriodDays = 0,
): Date | null {
  if (!targetDueDate) return null;
  return sharedCalculateEffectiveDeadline(targetDueDate, gracePeriodDays);
}

export function calculateDaysOverdue(
  effectiveDeadline: Date | null,
  currentTimestamp: number = Date.now(),
): number {
  if (!effectiveDeadline) return 0;
  return sharedCalculateDaysOverdue(
    effectiveDeadline,
    new Date(currentTimestamp),
  );
}

export { calculateRoundedLatePenalty };
