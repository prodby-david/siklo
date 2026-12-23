import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { SubmitPaymentDTO, RejectPaymentDTO } from '@siklo/shared-schemas';
import { ActivityService } from '../../activity/activity.service';
import { NotificationsService } from '../../notifications/notifications.service';
import { PaymentsRepository } from '../payments.repository';
import { calculateContributionDue } from '../utils/paymentCalculator';
import { selectCurrentCollectionRound } from '../utils/selectCurrentCollectionRound';
import { PrismaService } from '@/database/prisma.service';
import { S3Service } from '@/infrastructure/s3/s3.service';
import { UploadsService } from '../../uploads/uploads.service';
import {
  PaymentStatus,
  PaymentVerificationSource,
  Prisma,
  RoundStatus,
} from '@/generated/prisma/client';

@Injectable()
export class PaymentsSubmissionService {
  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly activityService: ActivityService,
    private readonly notificationsService: NotificationsService,
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
    private readonly uploadsService: UploadsService,
  ) {}

  private async getPendingPaymentForOrganizer(
    paymentId: string,
    organizerUserId: string,
    action: 'verify' | 'reject',
  ) {
    const payment = await this.paymentsRepository.findPaymentById(paymentId);
    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    if (payment.group.organizerId !== organizerUserId) {
      throw new ForbiddenException(`Only the organizer can ${action} payments`);
    }

    if (payment.userId === organizerUserId) {
      throw new ConflictException(
        'Organizer contributions must use the self-attested submission flow',
      );
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new ConflictException(
        `This payment has already been processed and can no longer be ${action}ed`,
      );
    }

    return {
      payment,
      cycleNum: payment.round?.cycleNumber || 1,
      turnNum: payment.round?.roundNumber || 1,
      memberName: payment.user?.name || 'Member',
    };
  }

  async submitPayment(dto: SubmitPaymentDTO, userId: string) {
    const normalizedProofUrl = dto.proofUrl?.trim() || undefined;

    await this.uploadsService.validateUploadedImage(
      normalizedProofUrl,
      userId,
      'payment-proof',
    );

    const result = await this.prisma.$transaction(async (tx) => {
      const round = await this.paymentsRepository.findRoundByRoundId(
        dto.roundId,
        tx,
      );
      if (!round) {
        throw new NotFoundException('Payment round not found');
      }

      await this.paymentsRepository.lockGroupForUpdate(tx, round.groupId);

      const group = await this.paymentsRepository.findGroupByGroupId(
        round.groupId,
        tx,
      );
      if (!group) {
        throw new NotFoundException('Group not found');
      }

      const membership = await this.paymentsRepository.findMembership(
        userId,
        group.id,
        tx,
      );
      if (!membership) {
        throw new ForbiddenException('You are not a member of this group');
      }

      if (!group.startDate) {
        throw new ConflictException('Group cycle has not started yet');
      }

      if (round.status !== RoundStatus.PENDING) {
        throw new ConflictException('This payment round is no longer open');
      }

      const memberCount = group.memberships?.length || group.maxMembers || 1;

      if (!group.allowedPaymentMethods.includes(dto.paymentMethod)) {
        throw new BadRequestException(
          'This payment method is not allowed for the group',
        );
      }

      const isOrganizerPayment = userId === group.organizerId;

      const rounds =
        await this.paymentsRepository.findRoundsWithVerifiedPaymentCounts(
          group.id,
          tx,
        );
      const currentRound = selectCurrentCollectionRound(rounds, memberCount);
      if (!currentRound || currentRound.id !== round.id) {
        throw new ConflictException(
          'Payments are only open for the current round',
        );
      }

      const existingPayment =
        await this.paymentsRepository.findPaymentByGroupRoundAndUser(
          group.id,
          round.id,
          userId,
          tx,
        );

      if (
        existingPayment &&
        existingPayment.status === PaymentStatus.VERIFIED
      ) {
        throw new ConflictException(
          'Your contribution for this cycle has already been verified and paid.',
        );
      }

      if (
        existingPayment &&
        existingPayment.status === PaymentStatus.PENDING &&
        !isOrganizerPayment
      ) {
        throw new ConflictException(
          'Your contribution is already awaiting organizer verification.',
        );
      }

      if (normalizedProofUrl) {
        const isProofKeyInUse =
          await this.paymentsRepository.hasPaymentWithProofKey(
            normalizedProofUrl,
            existingPayment?.id,
            tx,
          );
        if (isProofKeyInUse) {
          throw new ConflictException(
            'This payment proof image is already used by another payment.',
          );
        }
      }

      const now = new Date();
      const penaltyReferenceTime = existingPayment?.createdAt
        ? new Date(Math.min(now.getTime(), existingPayment.createdAt.getTime()))
        : now;
      const hasPaidOrganizerFee =
        await this.paymentsRepository.findPriorVerifiedOrganizerFeePayment(
          group.id,
          userId,
          tx,
        );

      const { penaltyAmount, organizerFeeAmount, totalAmount } =
        calculateContributionDue({
          now: penaltyReferenceTime,
          targetDate: round.targetDate,
          gracePeriodDays: group.gracePeriodDays,
          contributionAmount: group.contributionAmount,
          latePenaltyAmountRate: group.latePenaltyAmount,
          organizerFeeAmount: group.organizerFeeAmount || 0,
          isOrganizer: isOrganizerPayment,
          hasPaidOrganizerFee: Boolean(hasPaidOrganizerFee),
        });

      const paymentState = isOrganizerPayment
        ? {
            status: PaymentStatus.VERIFIED,
            verificationSource:
              PaymentVerificationSource.ORGANIZER_SELF_ATTESTED,
            verifiedAt: now,
          }
        : {
            status: PaymentStatus.PENDING,
            verificationSource: null,
            verifiedAt: null,
          };

      let savedPayment;
      try {
        if (existingPayment) {
          const allowedStatuses = isOrganizerPayment
            ? [PaymentStatus.REJECTED, PaymentStatus.PENDING]
            : [PaymentStatus.REJECTED];
          savedPayment = await this.paymentsRepository.resubmitPaymentRecord(
            existingPayment.id,
            allowedStatuses,
            {
              paymentMethod: dto.paymentMethod,
              baseAmount: group.contributionAmount,
              penaltyAmount,
              organizerFeeAmount,
              totalAmount,
              referenceNumber: dto.referenceNumber,
              proofUrl: normalizedProofUrl ?? null,
              rejectionReason: null,
              rejectionProofUrl: null,
              ...paymentState,
            },
            tx,
          );

          if (!savedPayment) {
            throw new ConflictException(
              'This payment has already been updated. Please refresh and try again.',
            );
          }
        } else {
          savedPayment = await this.paymentsRepository.createPayment(
            {
              groupId: group.id,
              roundId: round.id,
              userId,
              paymentMethod: dto.paymentMethod,
              baseAmount: group.contributionAmount,
              penaltyAmount,
              organizerFeeAmount,
              totalAmount,
              referenceNumber: dto.referenceNumber,
              proofUrl: normalizedProofUrl,
              ...paymentState,
            },
            tx,
          );
        }
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new ConflictException(
            'Your contribution for this round has already been submitted.',
          );
        }
        throw error;
      }

      const activity = await this.activityService.createActivity(
        {
          userId,
          groupId: group.id,
          activityType: isOrganizerPayment ? 'PAYMENT_VERIFIED' : 'PAYMENT',
          description: isOrganizerPayment
            ? `${membership.user.name} declared their organizer contribution for Cycle #${round.cycleNumber} Turn #${round.roundNumber}.`
            : `${membership.user.name} submitted payment proof for Cycle #${round.cycleNumber} Turn #${round.roundNumber}.`,
        },
        tx,
      );

      const previousProofUrl =
        existingPayment?.proofUrl &&
        existingPayment.proofUrl !== normalizedProofUrl &&
        !(await this.paymentsRepository.hasPaymentWithProofKey(
          existingPayment.proofUrl,
          undefined,
          tx,
        ))
          ? existingPayment.proofUrl
          : null;

      const previousRejectionProofUrl =
        existingPayment?.rejectionProofUrl &&
        !(await this.paymentsRepository.hasPaymentWithProofKey(
          existingPayment.rejectionProofUrl,
          undefined,
          tx,
        ))
          ? existingPayment.rejectionProofUrl
          : null;

      return {
        savedPayment,
        cycleNumber: round.cycleNumber,
        turnNumber: round.roundNumber,
        activity,
        groupId: group.id,
        organizerId: group.organizerId,
        memberName: membership.user.name,
        isOrganizerPayment,
        previousProofUrl,
        previousRejectionProofUrl,
      };
    });

    if (result.previousProofUrl) {
      await this.s3Service.deleteObjectSafely(result.previousProofUrl);
    }

    if (result.previousRejectionProofUrl) {
      await this.s3Service.deleteObjectSafely(result.previousRejectionProofUrl);
    }

    this.activityService.broadcastActivity(result.activity);

    if (!result.isOrganizerPayment) {
      await this.notificationsService.createNotification({
        userId: result.organizerId,
        groupId: result.groupId,
        notificationType: 'PAYMENT',
        description: `${result.memberName} submitted payment proof for Cycle #${result.cycleNumber} (Turn #${result.turnNumber}). Please review and verify.`,
      });
    }

    return {
      message: result.isOrganizerPayment
        ? 'Organizer contribution recorded as self-attested'
        : 'Payment proof submitted successfully',
      payment: result.savedPayment,
    };
  }

  async verifyPayment(paymentId: string, organizerUserId: string) {
    const { payment, cycleNum, turnNum, memberName } =
      await this.getPendingPaymentForOrganizer(
        paymentId,
        organizerUserId,
        'verify',
      );

    const { updatedPayment, activity } = await this.prisma.$transaction(
      async (tx) => {
        const verified =
          await this.paymentsRepository.updatePaymentStatusVerified(
            paymentId,
            payment.updatedAt,
            tx,
          );

        if (!verified) {
          throw new ConflictException(
            'This payment has already been processed and can no longer be verified',
          );
        }

        const activity = await this.activityService.createActivity(
          {
            userId: payment.userId,
            groupId: payment.groupId,
            activityType: 'PAYMENT_VERIFIED',
            description: `${memberName}'s payment for Turn #${turnNum} (Cycle ${cycleNum}) was verified and approved by organizer.`,
          },
          tx,
        );

        return { updatedPayment: verified, activity };
      },
    );

    this.activityService.broadcastActivity(activity);

    await this.notificationsService.createNotification({
      userId: payment.userId,
      groupId: payment.groupId,
      notificationType: 'PAYMENT',
      description: `Your payment of ₱${updatedPayment.totalAmount.toLocaleString()} for Turn #${turnNum} (Cycle ${cycleNum}) was approved and verified by the organizer.`,
    });

    return {
      message: 'Payment verified successfully',
      payment: updatedPayment,
    };
  }

  async rejectPayment(
    paymentId: string,
    dto: RejectPaymentDTO,
    organizerUserId: string,
  ) {
    const { payment, cycleNum, turnNum, memberName } =
      await this.getPendingPaymentForOrganizer(
        paymentId,
        organizerUserId,
        'reject',
      );

    const normalizedRejectionProofUrl =
      dto.rejectionProofUrl?.trim() || undefined;

    await this.uploadsService.validateUploadedImage(
      normalizedRejectionProofUrl,
      organizerUserId,
      'rejection-proof',
    );

    const { updatedPayment, activity } = await this.prisma.$transaction(
      async (tx) => {
        if (normalizedRejectionProofUrl) {
          const isProofKeyInUse =
            await this.paymentsRepository.hasPaymentWithProofKey(
              normalizedRejectionProofUrl,
              paymentId,
              tx,
            );
          if (isProofKeyInUse) {
            throw new ConflictException(
              'This rejection proof image is already used by another payment.',
            );
          }
        }

        const rejected =
          await this.paymentsRepository.updatePaymentStatusRejected(
            paymentId,
            payment.updatedAt,
            dto.rejectionReason,
            normalizedRejectionProofUrl,
            tx,
          );

        if (!rejected) {
          throw new ConflictException(
            'This payment has already been processed and can no longer be rejected',
          );
        }

        const activity = await this.activityService.createActivity(
          {
            userId: payment.userId,
            groupId: payment.groupId,
            activityType: 'PAYMENT_REJECTED',
            description: `${memberName}'s payment for Turn #${turnNum} (Cycle ${cycleNum}) was rejected by the organizer.`,
          },
          tx,
        );

        return { updatedPayment: rejected, activity };
      },
    );

    this.activityService.broadcastActivity(activity);

    await this.notificationsService.createNotification({
      userId: payment.userId,
      groupId: payment.groupId,
      notificationType: 'PAYMENT',
      description: `Your payment proof for Turn #${turnNum} (Cycle ${cycleNum}) was rejected: ${dto.rejectionReason}. Please resubmit valid payment proof.`,
    });

    return {
      message: 'Payment rejected successfully',
      payment: updatedPayment,
    };
  }
}
