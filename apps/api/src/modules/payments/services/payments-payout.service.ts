import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { ActivityType, RoundStatus } from '@/generated/prisma/client';
import {
  DisbursePayoutDTO,
  ConfirmPayoutReceiptDTO,
  computeGroupCompletion,
} from '@siklo/shared-schemas';
import { ActivityService } from '../../activity/activity.service';
import { GroupsCoreService } from '../../groups/services/groups-core.service';
import { NotificationsService } from '../../notifications/notifications.service';
import { PaymentsRepository } from '../payments.repository';
import { PrismaService } from '@/database/prisma.service';
import { selectCurrentCollectionRound } from '../utils/selectCurrentCollectionRound';
import { UploadsService } from '../../uploads/uploads.service';

const DISBURSEMENT_CHANNEL_LABELS: Record<string, string> = {
  CASH: 'Cash / In-person Handover',
  E_WALLET: 'E-Wallet',
  BANK_TRANSFER: 'Bank Transfer',
};

@Injectable()
export class PaymentsPayoutService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly activityService: ActivityService,
    private readonly groupsCoreService: GroupsCoreService,
    private readonly notificationsService: NotificationsService,
    private readonly prisma: PrismaService,
    private readonly uploadsService: UploadsService,
  ) {}

  private calculatePoolTotal(
    contributionAmount: number,
    totalMembers: number,
  ): number {
    return (contributionAmount || 0) * totalMembers;
  }

  async disbursePayout(dto: DisbursePayoutDTO, organizerUserId: string) {
    const round = await this.paymentsRepository.findRoundByRoundId(dto.roundId);
    if (!round) {
      throw new NotFoundException('Payout round not found');
    }

    const group = await this.groupsCoreService.getGroupAccessSummary(
      round.groupId,
      organizerUserId,
    );

    if (group.organizerId !== organizerUserId) {
      throw new ForbiddenException(
        'Only the group organizer can disburse round payouts',
      );
    }

    if (!group.startDate) {
      throw new ConflictException('Group cycle has not started yet');
    }

    if (round.status !== RoundStatus.PENDING) {
      throw new ConflictException(
        'This payout round is not awaiting disbursement',
      );
    }

    const memberships = group.memberships || [];
    const recipientMembership = memberships.find(
      (membership) => membership.userId === round.recipientId,
    );

    if (!recipientMembership) {
      throw new NotFoundException('Recipient member not found for this turn');
    }

    const allowedMethods =
      group.allowedPaymentMethods && group.allowedPaymentMethods.length > 0
        ? group.allowedPaymentMethods
        : ['CASH'];
    if (!allowedMethods.includes(dto.paymentMethod)) {
      throw new BadRequestException(
        `${dto.paymentMethod.replace('_', ' ')} disbursement is not enabled for this group`,
      );
    }

    const totalMembers = memberships.length || group.maxMembers;
    const recipientName =
      recipientMembership.user?.name || 'Scheduled Beneficiary';
    const recipientUserId = recipientMembership.userId;
    const poolTotal = this.calculatePoolTotal(
      group.contributionAmount,
      totalMembers,
    );

    const gatewayInfo =
      DISBURSEMENT_CHANNEL_LABELS[dto.paymentMethod] ||
      dto.paymentMethod.replace('_', ' ');

    const normalizedProofUrl = dto.proofUrl?.trim() || null;

    await this.uploadsService.validateUploadedImage(
      normalizedProofUrl,
      organizerUserId,
      'disbursement-proof',
    );

    const description = `Organizer disbursed the lump-sum payout of ₱${poolTotal.toLocaleString()} to ${recipientName} for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}) via ${gatewayInfo}.`;

    const { updatedRound, activity } = await this.prisma.$transaction(
      async (tx) => {
        await this.paymentsRepository.lockGroupForUpdate(tx, group.id);

        const currentRound =
          await this.paymentsRepository.findCurrentRoundByGroupId(group.id, tx);
        if (currentRound?.id !== round.id) {
          throw new ConflictException(
            'Payouts must be disbursed in round order',
          );
        }

        const roundPayments =
          await this.paymentsRepository.findVerifiedPaymentsByRoundId(
            round.id,
            tx,
          );
        const verifiedUserIds = new Set(roundPayments.map((p) => p.userId));

        if (
          verifiedUserIds.size !== memberships.length ||
          memberships.some(
            (membership) => !verifiedUserIds.has(membership.userId),
          )
        ) {
          throw new BadRequestException(
            `All ${totalMembers} members must complete their contributions before releasing payout`,
          );
        }

        const activeRound = await this.paymentsRepository.transitionRoundStatus(
          round.id,
          RoundStatus.PENDING,
          RoundStatus.DISBURSED,
          {
            disbursedAt: new Date(),
            disbursementReferenceNumber: dto.referenceNumber || null,
            disbursementProofUrl: normalizedProofUrl,
          },
          tx,
        );
        if (!activeRound) {
          throw new ConflictException('This payout round has already changed');
        }

        const activity = await this.activityService.createActivity(
          {
            userId: organizerUserId,
            groupId: group.id,
            activityType: ActivityType.PAYOUT_DISBURSED,
            description,
          },
          tx,
        );

        return { updatedRound: activeRound, activity };
      },
    );

    this.activityService.broadcastActivity(activity);

    if (recipientUserId && recipientUserId !== organizerUserId) {
      await this.notificationsService.createNotification({
        userId: recipientUserId,
        groupId: group.id,
        notificationType: 'PAYOUT',
        description: `Organizer has disbursed your payout of ₱${poolTotal.toLocaleString()} for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}).`,
      });
    }

    return {
      success: true,
      message: 'Payout marked as disbursed and awaiting recipient confirmation',
      round: updatedRound,
      poolTotal,
      recipientName,
    };
  }

  async confirmPayoutReceipt(
    dto: ConfirmPayoutReceiptDTO,
    recipientUserId: string,
  ) {
    const round = await this.paymentsRepository.findRoundByRoundId(dto.roundId);
    if (!round) {
      throw new NotFoundException('Payout round not found');
    }

    const group = await this.groupsCoreService.getGroupAccessSummary(
      round.groupId,
      recipientUserId,
    );

    if (!group.startDate) {
      throw new ConflictException('Group cycle has not started yet');
    }

    const memberships = group.memberships || [];
    const userMembership = memberships.find(
      (m) => m.userId === recipientUserId,
    );
    if (!userMembership) {
      throw new ForbiddenException('You are not a member of this group');
    }

    if (round.recipientId !== recipientUserId) {
      throw new ForbiddenException(
        'Only the assigned recipient can confirm this payout receipt',
      );
    }

    if (round.status !== RoundStatus.DISBURSED) {
      throw new ConflictException(
        round.status === RoundStatus.RECEIVED
          ? 'Payout receipt for this round has already been confirmed'
          : 'The organizer has not disbursed this payout yet',
      );
    }

    const totalMembers = memberships.length || group.maxMembers;
    const poolTotal = this.calculatePoolTotal(
      group.contributionAmount,
      totalMembers,
    );
    const isOrganizerRecipient = group.organizerId === recipientUserId;
    const description = isOrganizerRecipient
      ? `Organizer ${userMembership.user.name} self-confirmed receipt of ₱${poolTotal.toLocaleString()} payout for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}).`
      : `${userMembership.user.name} confirmed receipt of ₱${poolTotal.toLocaleString()} payout for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}).`;

    const result = await this.prisma.$transaction(async (tx) => {
      await this.paymentsRepository.lockGroupForUpdate(tx, group.id);

      const receivedRound = await this.paymentsRepository.transitionRoundStatus(
        round.id,
        RoundStatus.DISBURSED,
        RoundStatus.RECEIVED,
        { receivedAt: new Date(), receiptNotes: dto.notes || null },
        tx,
      );
      if (!receivedRound) {
        throw new ConflictException('This payout round has already changed');
      }

      const payoutActivity = await this.activityService.createActivity(
        {
          userId: recipientUserId,
          groupId: group.id,
          activityType: ActivityType.PAYOUT_RECEIVED,
          description,
        },
        tx,
      );

      const roundsWithCounts =
        await this.paymentsRepository.findRoundsWithVerifiedPaymentCounts(
          group.id,
          tx,
        );
      const nextRound = selectCurrentCollectionRound(
        roundsWithCounts,
        memberships.length,
      );

      let isComplete = false;
      let cycleClosedActivity: Awaited<
        ReturnType<ActivityService['createActivity']>
      > | null = null;

      if (!nextRound) {
        const completionState =
          await this.paymentsRepository.findGroupCompletionState(group.id, tx);
        const completionInput = completionState ?? {
          ...group,
          rounds: (group.rounds ?? []).map((r) =>
            r.id === round.id ? { ...r, status: RoundStatus.RECEIVED } : r,
          ),
        };
        isComplete = computeGroupCompletion(completionInput).isComplete;

        if (isComplete) {
          cycleClosedActivity = await this.activityService.createActivity(
            {
              userId: recipientUserId,
              groupId: group.id,
              activityType: ActivityType.CYCLE_CLOSED,
              description: `All turns and payouts for "${group.name}" have been completed. Cycle closed.`,
            },
            tx,
          );
        }
      }

      return {
        receivedRound,
        payoutActivity,
        nextRound,
        isComplete,
        cycleClosedActivity,
      };
    });

    this.activityService.broadcastActivity(result.payoutActivity);
    if (result.cycleClosedActivity) {
      this.activityService.broadcastActivity(result.cycleClosedActivity);
    }

    if (group.organizerId && group.organizerId !== recipientUserId) {
      await this.notificationsService.createNotification({
        userId: group.organizerId,
        groupId: group.id,
        notificationType: 'PAYOUT',
        description: `${userMembership.user.name} confirmed receiving their ₱${poolTotal.toLocaleString()} payout for Turn #${round.roundNumber} (Cycle ${round.cycleNumber}).`,
      });
    }

    if (result.nextRound) {
      const nextRound = result.nextRound;
      await this.notificationsService.createNotificationsMany(
        memberships
          .filter((member) => member.userId !== recipientUserId)
          .map((member) => ({
            userId: member.userId,
            groupId: group.id,
            notificationType: 'PAYOUT',
            description: `Turn #${nextRound.roundNumber} (Cycle ${nextRound.cycleNumber}) contributions are now open.`,
          })),
      );
    } else if (result.isComplete) {
      const notifyUserIds = Array.from(
        new Set([
          ...memberships.map((m) => m.userId),
          ...(group.organizerId ? [group.organizerId] : []),
        ]),
      );

      await this.notificationsService.createNotificationsMany(
        notifyUserIds.map((memberId) => ({
          userId: memberId,
          groupId: group.id,
          notificationType: 'ANNOUNCEMENT',
          description: `Congratulations! All turns and payouts for "${group.name}" have been completed.`,
        })),
      );
    }

    return {
      success: true,
      message: 'Payout receipt confirmed successfully',
      round: result.receivedRound,
      poolTotal,
    };
  }
}
