import { Injectable, ForbiddenException } from '@nestjs/common';
import { PaymentStatus, RoundStatus } from '@/generated/prisma/client';
import { PaymentsRepository } from '../payments.repository';
import { GroupsCoreService } from '../../groups/services/groups-core.service';
import { GroupWithMembershipsAndRounds } from '../payments.types';
import { computeGroupCompletion } from '@siklo/shared-schemas';
import { calculateContributionDue } from '../utils/paymentCalculator';
import { S3Service } from '@/infrastructure/s3/s3.service';

function sortByCycleAndRound<
  T extends { cycleNumber: number; roundNumber: number },
>(rounds: T[]): T[] {
  return [...rounds].sort((a, b) =>
    a.cycleNumber !== b.cycleNumber
      ? a.cycleNumber - b.cycleNumber
      : a.roundNumber - b.roundNumber,
  );
}

@Injectable()
export class PaymentsScheduleService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly groupsCoreService: GroupsCoreService,
    private readonly s3Service: S3Service,
  ) {}

  async getPendingPayments(groupId?: string, organizerUserId?: string) {
    if (!organizerUserId) {
      throw new ForbiddenException(
        'Authentication required to view pending verification queue',
      );
    }

    let payments;
    if (groupId) {
      const group = await this.groupsCoreService.getGroupAccessSummary(
        groupId,
        organizerUserId,
      );
      if (group.organizerId !== organizerUserId) {
        throw new ForbiddenException(
          'Only the organizer can view pending verification queue',
        );
      }
      payments =
        await this.paymentsRepository.findPendingPaymentsByGroupId(groupId);
    } else {
      payments =
        await this.paymentsRepository.findPendingPaymentsByOrganizerId(
          organizerUserId,
        );
    }

    return Promise.all(
      payments.map(async (payment) => ({
        ...payment,
        proofUrl: await this.s3Service.signOptionalKey(payment.proofUrl),
        rejectionProofUrl: await this.s3Service.signOptionalKey(
          payment.rejectionProofUrl,
        ),
      })),
    );
  }

  async getNearestUnpaidContribution(userId: string) {
    const activeGroups =
      await this.paymentsRepository.findUserActiveGroupsWithMemberships(userId);

    const nonCompletedGroups = activeGroups.filter(
      (group) => !this.isGroupComplete(group),
    );

    const due = this.computeNextUnpaidContribution(nonCompletedGroups, userId);
    const payout = this.computeNextUpcomingPayout(nonCompletedGroups, userId);

    return {
      nextContributionAmount: due.amount,
      nearestDueDate: due.dueDate,
      dueGroupName: due.groupName,
      dueGroupId: due.groupId,
      activeGroupsCount: nonCompletedGroups.length,
      nextPayoutDate: payout.date,
      nextPayoutAmount: payout.amount,
      nextPayoutGroupName: payout.groupName,
      nextPayoutGroupId: payout.groupId,
    };
  }

  isGroupComplete(group: GroupWithMembershipsAndRounds): boolean {
    return computeGroupCompletion(group).isComplete;
  }

  computeNextUnpaidContribution(
    groups: GroupWithMembershipsAndRounds[],
    userId: string,
  ) {
    let earliestDue: {
      amount: number;
      dueDate: string | null;
      groupName: string;
      groupId: string;
    } | null = null;

    for (const group of groups) {
      if (!group.startDate) continue;

      const membership = group.memberships.find((m) => m.userId === userId);
      if (!membership) continue;

      const paidRoundIds = new Set(
        (group.payments || [])
          .filter(
            (p) => p.status === PaymentStatus.VERIFIED && p.userId === userId,
          )
          .map((p) => p.roundId),
      );

      const nextUnpaid = sortByCycleAndRound(group.rounds ?? []).find(
        (round) => !paidRoundIds.has(round.id),
      );
      if (!nextUnpaid) continue;

      const targetDate = nextUnpaid.targetDate
        ? new Date(nextUnpaid.targetDate)
        : null;
      const dueIso = targetDate ? targetDate.toISOString() : null;

      const hasPaidOrganizerFee = (group.payments || []).some(
        (p) =>
          p.status === PaymentStatus.VERIFIED &&
          p.userId === userId &&
          (p.organizerFeeAmount ?? 0) > 0,
      );

      const { totalAmount } = targetDate
        ? calculateContributionDue({
            now: new Date(),
            targetDate,
            gracePeriodDays: group.gracePeriodDays ?? 0,
            contributionAmount: group.contributionAmount,
            latePenaltyAmountRate: group.latePenaltyAmount ?? 0,
            organizerFeeAmount: group.organizerFeeAmount ?? 0,
            isOrganizer: group.organizerId === userId,
            hasPaidOrganizerFee,
          })
        : calculateContributionDue({
            now: new Date(0),
            targetDate: new Date(0),
            gracePeriodDays: 0,
            contributionAmount: group.contributionAmount,
            latePenaltyAmountRate: 0,
            organizerFeeAmount: group.organizerFeeAmount ?? 0,
            isOrganizer: group.organizerId === userId,
            hasPaidOrganizerFee,
          });

      if (
        !earliestDue ||
        (dueIso !== null &&
          (!earliestDue.dueDate || dueIso < earliestDue.dueDate))
      ) {
        earliestDue = {
          amount: totalAmount,
          dueDate: dueIso,
          groupName: group.name,
          groupId: group.id,
        };
      }
    }

    return (
      earliestDue || {
        amount: 0,
        dueDate: null,
        groupName: '',
        groupId: '',
      }
    );
  }

  computeNextUpcomingPayout(
    groups: GroupWithMembershipsAndRounds[],
    userId: string,
  ) {
    let earliestPayout: {
      date: string | null;
      amount: number;
      groupName: string;
      groupId: string;
    } | null = null;

    for (const group of groups) {
      if (!group.startDate) continue;

      const membership = group.memberships.find((m) => m.userId === userId);
      if (!membership) continue;

      const payoutAmount =
        group.contributionAmount *
        (group.memberships.length || group.maxMembers);

      const nextOwnRound = sortByCycleAndRound(group.rounds ?? []).find(
        (round) =>
          round.recipientId === userId && round.status !== RoundStatus.RECEIVED,
      );
      if (!nextOwnRound) continue;

      const payoutIso = nextOwnRound.targetDate
        ? new Date(nextOwnRound.targetDate).toISOString()
        : null;

      if (
        !earliestPayout ||
        (payoutIso !== null &&
          (!earliestPayout.date || payoutIso < earliestPayout.date))
      ) {
        earliestPayout = {
          date: payoutIso,
          amount: payoutAmount,
          groupName: group.name,
          groupId: group.id,
        };
      }
    }

    return (
      earliestPayout || {
        date: null,
        amount: 0,
        groupName: '',
        groupId: '',
      }
    );
  }
}
