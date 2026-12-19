import {
  calculateContributionDue,
  calculatePenaltyAmount,
} from './paymentCalculator';

describe('calculatePenaltyAmount', () => {
  const targetDate = new Date('2026-10-01T00:00:00.000Z');

  it('returns 0 before or through the grace period UTC end of day', () => {
    const endOfGraceDay = new Date('2026-10-03T23:59:59.999Z');
    const beforeDeadline = new Date('2026-10-03T00:00:01.000Z');

    expect(calculatePenaltyAmount(beforeDeadline, targetDate, 2, 550, 5)).toBe(
      0,
    );
    expect(calculatePenaltyAmount(endOfGraceDay, targetDate, 2, 550, 5)).toBe(
      0,
    );
  });

  it('rounds ₱550 @ 5% for 1 day overdue after UTC end of day to an integer (28)', () => {
    const oneSecondOverdue = new Date('2026-10-04T00:00:00.000Z');

    const penalty = calculatePenaltyAmount(
      oneSecondOverdue,
      targetDate,
      2,
      550,
      5,
    );

    expect(Number.isInteger(penalty)).toBe(true);
    expect(penalty).toBe(28);
  });

  it('does not penalize sub-day startDate rounds on the due date itself', () => {
    const subDayTarget = new Date('2026-10-01T15:00:00.000Z');

    expect(
      calculatePenaltyAmount(
        new Date('2026-10-01T20:00:00.000Z'),
        subDayTarget,
        0,
        550,
        5,
      ),
    ).toBe(0);
    expect(
      calculatePenaltyAmount(
        new Date('2026-10-02T00:00:00.000Z'),
        subDayTarget,
        0,
        550,
        5,
      ),
    ).toBe(28);
  });

  it('multiplies overdue days and rounds cleanly', () => {
    const threeDaysOverdue = new Date('2026-10-04T00:00:00.000Z');

    const penalty = calculatePenaltyAmount(
      threeDaysOverdue,
      targetDate,
      0,
      550,
      5,
    );

    expect(Number.isInteger(penalty)).toBe(true);
    expect(penalty).toBe(83);
  });

  it('returns 0 when penalty rate or contribution is zero', () => {
    const overdue = new Date('2026-10-05T00:00:00.000Z');

    expect(calculatePenaltyAmount(overdue, targetDate, 0, 550, 0)).toBe(0);
    expect(calculatePenaltyAmount(overdue, targetDate, 0, 0, 5)).toBe(0);
  });
});

describe('calculateContributionDue', () => {
  const targetDate = new Date('2026-10-01T00:00:00.000Z');

  it('includes late penalty and one-time organizer fee for regular unpaid member', () => {
    const result = calculateContributionDue({
      now: new Date('2026-10-04T00:00:00.000Z'),
      targetDate,
      gracePeriodDays: 0,
      contributionAmount: 550,
      latePenaltyAmountRate: 5,
      organizerFeeAmount: 50,
      isOrganizer: false,
      hasPaidOrganizerFee: false,
    });

    expect(result).toEqual({
      baseAmount: 550,
      penaltyAmount: 83,
      organizerFeeAmount: 50,
      totalAmount: 683,
    });
  });

  it('waives organizer fee for organizer and for members who already paid it', () => {
    const forOrganizer = calculateContributionDue({
      now: new Date('2026-10-04T00:00:00.000Z'),
      targetDate,
      gracePeriodDays: 0,
      contributionAmount: 550,
      latePenaltyAmountRate: 5,
      organizerFeeAmount: 50,
      isOrganizer: true,
      hasPaidOrganizerFee: false,
    });

    const afterPaidFee = calculateContributionDue({
      now: new Date('2026-10-01T00:00:00.000Z'),
      targetDate,
      gracePeriodDays: 0,
      contributionAmount: 550,
      latePenaltyAmountRate: 5,
      organizerFeeAmount: 50,
      isOrganizer: false,
      hasPaidOrganizerFee: true,
    });

    expect(forOrganizer.organizerFeeAmount).toBe(0);
    expect(forOrganizer.totalAmount).toBe(633);
    expect(afterPaidFee).toEqual({
      baseAmount: 550,
      penaltyAmount: 0,
      organizerFeeAmount: 0,
      totalAmount: 550,
    });
  });
});
