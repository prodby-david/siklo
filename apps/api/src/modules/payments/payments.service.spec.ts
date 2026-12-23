import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PaymentsRepository } from './payments.repository';
import { PaymentsSubmissionService } from './services/payments-submission.service';
import { PaymentsScheduleService } from './services/payments-schedule.service';
import { PaymentsPayoutService } from './services/payments-payout.service';
import { ActivityService } from '../activity/activity.service';
import { NotificationsService } from '../notifications/notifications.service';
import { GroupsCoreService } from '../groups/services/groups-core.service';
import { PrismaService } from '@/database/prisma.service';
import { S3Service } from '@/infrastructure/s3/s3.service';
import { UploadsService } from '../uploads/uploads.service';

describe('Payments modules', () => {
  let submissionService: PaymentsSubmissionService;
  let scheduleService: PaymentsScheduleService;
  let payoutService: PaymentsPayoutService;
  let paymentsRepository: {
    lockGroupForUpdate: jest.Mock;
    findPaymentById: jest.Mock;
    updatePaymentStatusVerified: jest.Mock;
    updatePaymentStatusRejected: jest.Mock;
    findGroupByGroupId: jest.Mock;
    findRoundByRoundId: jest.Mock;
    findCurrentRoundByGroupId: jest.Mock;
    findRoundsWithVerifiedPaymentCounts: jest.Mock;
    findMembership: jest.Mock;
    createPayment: jest.Mock;
    findPaymentByGroupRoundAndUser: jest.Mock;
    findPriorVerifiedOrganizerFeePayment: jest.Mock;
    hasPaymentWithProofKey: jest.Mock;
    resubmitPaymentRecord: jest.Mock;
    findVerifiedPaymentsByRoundId: jest.Mock;
    findGroupCompletionState: jest.Mock;
    findUserActiveGroupsWithMemberships: jest.Mock;
    findPendingPaymentsByGroupId: jest.Mock;
    findPendingPaymentsByOrganizerId: jest.Mock;
    transitionRoundStatus: jest.Mock;
  };
  let activityService: {
    createActivity: jest.Mock;
    broadcastActivity: jest.Mock;
  };
  let notificationsService: {
    createNotification: jest.Mock;
    createNotificationsMany: jest.Mock;
  };
  let groupsCoreService: { getGroupAccessSummary: jest.Mock };
  let s3Service: {
    signOptionalKey: jest.Mock;
    deleteObjectSafely: jest.Mock;
  };
  let uploadsService: {
    validateUploadedImage: jest.Mock;
  };

  beforeEach(async () => {
    paymentsRepository = {
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
      findPaymentById: jest.fn(),
      updatePaymentStatusVerified: jest.fn(),
      updatePaymentStatusRejected: jest.fn(),
      findGroupByGroupId: jest.fn(),
      findRoundByRoundId: jest.fn(),
      findCurrentRoundByGroupId: jest.fn(),
      findRoundsWithVerifiedPaymentCounts: jest.fn(),
      findMembership: jest.fn(),
      createPayment: jest.fn(),
      findPaymentByGroupRoundAndUser: jest.fn(),
      findPriorVerifiedOrganizerFeePayment: jest.fn().mockResolvedValue(null),
      hasPaymentWithProofKey: jest.fn().mockResolvedValue(false),
      resubmitPaymentRecord: jest.fn(),
      findVerifiedPaymentsByRoundId: jest.fn().mockResolvedValue([]),
      findGroupCompletionState: jest.fn().mockResolvedValue(null),
      findUserActiveGroupsWithMemberships: jest.fn().mockResolvedValue([]),
      findPendingPaymentsByGroupId: jest.fn().mockResolvedValue([]),
      findPendingPaymentsByOrganizerId: jest.fn().mockResolvedValue([]),
      transitionRoundStatus: jest.fn(),
    };

    activityService = {
      createActivity: jest
        .fn()
        .mockResolvedValue({ id: 'act-1', groupId: 'group-1' }),
      broadcastActivity: jest.fn(),
    };

    notificationsService = {
      createNotification: jest.fn().mockResolvedValue({}),
      createNotificationsMany: jest.fn().mockResolvedValue([]),
    };

    groupsCoreService = {
      getGroupAccessSummary: jest.fn(),
    };

    const prismaService = {
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({}),
      ),
    };

    s3Service = {
      signOptionalKey: jest.fn(async (key: string | null | undefined) =>
        key ? `https://signed.example/${key}` : null,
      ),
      deleteObjectSafely: jest.fn().mockResolvedValue(undefined),
    };

    uploadsService = {
      validateUploadedImage: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsSubmissionService,
        PaymentsScheduleService,
        PaymentsPayoutService,
        { provide: PaymentsRepository, useValue: paymentsRepository },
        { provide: ActivityService, useValue: activityService },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: GroupsCoreService, useValue: groupsCoreService },
        { provide: PrismaService, useValue: prismaService },
        { provide: S3Service, useValue: s3Service },
        { provide: UploadsService, useValue: uploadsService },
      ],
    }).compile();

    submissionService = module.get(PaymentsSubmissionService);
    scheduleService = module.get(PaymentsScheduleService);
    payoutService = module.get(PaymentsPayoutService);
  });

  describe('verifyPayment and rejectPayment', () => {
    const updatedAt = new Date('2026-01-01T00:00:00.000Z');

    it('verifies pending payment atomically with updatedAt CAS guard and notifies updated totalAmount post-commit', async () => {
      paymentsRepository.findPaymentById.mockResolvedValue({
        id: 'pay-1',
        userId: 'member-1',
        groupId: 'group-1',
        totalAmount: 1000,
        status: 'PENDING',
        updatedAt,
        group: { organizerId: 'organizer-1' },
        user: { name: 'Member 1' },
        round: { cycleNumber: 1, roundNumber: 1 },
      });
      paymentsRepository.updatePaymentStatusVerified.mockResolvedValue({
        id: 'pay-1',
        status: 'VERIFIED',
        totalAmount: 1150,
      });

      const result = await submissionService.verifyPayment(
        'pay-1',
        'organizer-1',
      );

      expect(
        paymentsRepository.updatePaymentStatusVerified,
      ).toHaveBeenCalledWith('pay-1', updatedAt, expect.anything());
      expect(result.payment.status).toBe('VERIFIED');
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
      expect(notificationsService.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          description: expect.stringContaining('1,150'),
        }),
      );
    });

    it('throws ConflictException if concurrent verify, reject, or ABA resubmit already changed the payment', async () => {
      paymentsRepository.findPaymentById.mockResolvedValue({
        id: 'pay-1',
        userId: 'member-1',
        groupId: 'group-1',
        totalAmount: 1000,
        status: 'PENDING',
        updatedAt,
        group: { organizerId: 'organizer-1' },
        user: { name: 'Member 1' },
        round: { cycleNumber: 1, roundNumber: 1 },
      });
      paymentsRepository.updatePaymentStatusVerified.mockResolvedValue(null);
      paymentsRepository.updatePaymentStatusRejected.mockResolvedValue(null);

      await expect(
        submissionService.verifyPayment('pay-1', 'organizer-1'),
      ).rejects.toThrow(ConflictException);
      expect(
        paymentsRepository.updatePaymentStatusVerified,
      ).toHaveBeenCalledWith('pay-1', updatedAt, expect.anything());
      await expect(
        submissionService.rejectPayment(
          'pay-1',
          { rejectionReason: 'Invalid proof' },
          'organizer-1',
        ),
      ).rejects.toThrow(ConflictException);
      expect(
        paymentsRepository.updatePaymentStatusRejected,
      ).toHaveBeenCalledWith(
        'pay-1',
        updatedAt,
        'Invalid proof',
        undefined,
        expect.anything(),
      );
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('rejects organizer self-verification', async () => {
      paymentsRepository.findPaymentById.mockResolvedValue({
        id: 'payment-1',
        userId: 'organizer-1',
        status: 'PENDING',
        group: { organizerId: 'organizer-1' },
      });

      await expect(
        submissionService.verifyPayment('payment-1', 'organizer-1'),
      ).rejects.toThrow(ConflictException);
    });

    it('omits rejectionReason from public activity while keeping it in private payer notification', async () => {
      paymentsRepository.findPaymentById.mockResolvedValue({
        id: 'pay-1',
        userId: 'member-1',
        groupId: 'group-1',
        totalAmount: 1000,
        status: 'PENDING',
        updatedAt,
        group: { organizerId: 'organizer-1' },
        user: { name: 'Member 1' },
        round: { cycleNumber: 1, roundNumber: 1 },
      });
      paymentsRepository.updatePaymentStatusRejected.mockResolvedValue({
        id: 'pay-1',
        status: 'REJECTED',
      });

      await submissionService.rejectPayment(
        'pay-1',
        { rejectionReason: 'Private screenshot mismatch' },
        'organizer-1',
      );

      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          activityType: 'PAYMENT_REJECTED',
          description: expect.not.stringContaining(
            'Private screenshot mismatch',
          ),
        }),
        expect.anything(),
      );
      expect(notificationsService.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'member-1',
          description: expect.stringContaining('Private screenshot mismatch'),
        }),
      );
    });
  });

  describe('submitPayment', () => {
    it('automatically enforces organizer fee server-side and attributes activity to submitting member', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        status: 'PENDING',
        cycleNumber: 1,
        roundNumber: 1,
        targetDate: new Date(Date.now() + 86400000),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date(),
        contributionAmount: 1000,
        gracePeriodDays: 0,
        latePenaltyAmount: 5,
        organizerFeeAmount: 150,
        allowedPaymentMethods: ['CASH'],
        memberships: [{ userId: 'member-1', position: 1 }],
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        position: 1,
        user: { name: 'Member One' },
      });
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue(null);
      paymentsRepository.createPayment.mockResolvedValue({
        id: 'pay-1',
        organizerFeeAmount: 150,
        totalAmount: 1150,
        status: 'PENDING',
      });

      await submissionService.submitPayment(
        {
          roundId: 'round-1',
          paymentMethod: 'CASH',
          referenceNumber: 'SECRET-PAY-REF',
        },
        'member-1',
      );

      expect(paymentsRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
      );
      expect(paymentsRepository.createPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'member-1',
          baseAmount: 1000,
          penaltyAmount: 0,
          organizerFeeAmount: 150,
          totalAmount: 1150,
          status: 'PENDING',
        }),
        expect.anything(),
      );
      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'member-1',
          activityType: 'PAYMENT',
          description: expect.not.stringContaining('SECRET-PAY-REF'),
        }),
        expect.anything(),
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
    });

    it('omits organizer fee once a prior verified fee payment exists', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-2',
        groupId: 'group-1',
        status: 'PENDING',
        cycleNumber: 1,
        roundNumber: 2,
        targetDate: new Date(Date.now() + 86400000),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date(),
        contributionAmount: 550,
        gracePeriodDays: 0,
        latePenaltyAmount: 5,
        organizerFeeAmount: 150,
        allowedPaymentMethods: ['CASH'],
        memberships: [{ userId: 'member-1', position: 1 }],
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-2',
          cycleNumber: 1,
          roundNumber: 2,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        position: 1,
        user: { name: 'Member One' },
      });
      paymentsRepository.findPriorVerifiedOrganizerFeePayment.mockResolvedValue(
        { id: 'prior-fee-pay' },
      );
      paymentsRepository.createPayment.mockResolvedValue({ id: 'pay-2' });

      await submissionService.submitPayment(
        { roundId: 'round-2', paymentMethod: 'CASH' },
        'member-1',
      );

      expect(paymentsRepository.createPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          organizerFeeAmount: 0,
          totalAmount: 550,
        }),
        expect.anything(),
      );
    });

    it('records organizer contribution as self-attested without organizer fee', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        status: 'PENDING',
        cycleNumber: 1,
        roundNumber: 1,
        targetDate: new Date(Date.now() + 86400000),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date(),
        contributionAmount: 1000,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 100,
        allowedPaymentMethods: ['CASH'],
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'organizer-1',
        position: 1,
        user: { name: 'Organizer' },
      });
      paymentsRepository.createPayment.mockResolvedValue({
        id: 'payment-1',
        status: 'VERIFIED',
        verificationSource: 'ORGANIZER_SELF_ATTESTED',
      });

      const result = await submissionService.submitPayment(
        {
          roundId: 'round-1',
          paymentMethod: 'CASH',
          referenceNumber: 'ORG-SECRET-REF',
        },
        'organizer-1',
      );

      expect(result.message).toBe(
        'Organizer contribution recorded as self-attested',
      );
      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          activityType: 'PAYMENT_VERIFIED',
          description: expect.not.stringContaining('ORG-SECRET-REF'),
        }),
        expect.anything(),
      );
      expect(notificationsService.createNotification).not.toHaveBeenCalled();
    });

    it('rejects non-member with ForbiddenException inside transaction before revealing round or method state', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        status: 'RECEIVED',
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: null,
        allowedPaymentMethods: ['CASH'],
        memberships: [{ userId: 'member-1', position: 1 }],
      });
      paymentsRepository.findMembership.mockResolvedValue(null);

      await expect(
        submissionService.submitPayment(
          { roundId: 'round-1', paymentMethod: 'E_WALLET' },
          'outsider-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('caps late penalty on resubmission to the original submission timestamp', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        status: 'PENDING',
        cycleNumber: 1,
        roundNumber: 1,
        targetDate: new Date('2026-01-10T00:00:00.000Z'),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date('2026-01-01T00:00:00.000Z'),
        contributionAmount: 1000,
        gracePeriodDays: 0,
        latePenaltyAmount: 5,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['CASH'],
        memberships: [{ userId: 'member-1', position: 1 }],
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        position: 1,
        user: { name: 'Member One' },
      });
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue({
        id: 'pay-1',
        status: 'REJECTED',
        createdAt: new Date('2026-01-10T12:00:00.000Z'),
      });
      paymentsRepository.resubmitPaymentRecord.mockResolvedValue({
        id: 'pay-1',
        status: 'PENDING',
        penaltyAmount: 0,
        totalAmount: 1000,
      });

      await submissionService.submitPayment(
        { roundId: 'round-1', paymentMethod: 'CASH' },
        'member-1',
      );

      expect(paymentsRepository.resubmitPaymentRecord).toHaveBeenCalledWith(
        'pay-1',
        ['REJECTED'],
        expect.objectContaining({
          penaltyAmount: 0,
          totalAmount: 1000,
        }),
        expect.anything(),
      );
    });

    it('rejects resubmission with ConflictException when status changed concurrently', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        status: 'PENDING',
        cycleNumber: 1,
        roundNumber: 1,
        targetDate: new Date(Date.now() + 86400000),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date(),
        contributionAmount: 1000,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['CASH'],
        memberships: [{ userId: 'member-1', position: 1 }],
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        position: 1,
        user: { name: 'Member One' },
      });
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue({
        id: 'pay-1',
        status: 'REJECTED',
      });
      paymentsRepository.resubmitPaymentRecord.mockResolvedValue(null);

      await expect(
        submissionService.submitPayment(
          { roundId: 'round-1', paymentMethod: 'CASH' },
          'member-1',
        ),
      ).rejects.toThrow(ConflictException);
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });
  });

  describe('disbursePayout', () => {
    it('prevents out-of-order disbursement when earlier round is still pending', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'r-2',
        groupId: 'group-1',
        status: 'PENDING',
        recipientId: 'user-2',
        cycleNumber: 1,
        roundNumber: 2,
      });
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        startDate: new Date(),
        organizerId: 'organizer-1',
        contributionAmount: 1000,
        maxMembers: 2,
        allowedPaymentMethods: ['CASH'],
        memberships: [
          { userId: 'user-1', position: 1, user: { name: 'Member 1' } },
          { userId: 'user-2', position: 2, user: { name: 'Member 2' } },
        ],
      });
      paymentsRepository.findCurrentRoundByGroupId.mockResolvedValue({
        id: 'r-1',
      });

      await expect(
        payoutService.disbursePayout(
          { roundId: 'r-2', paymentMethod: 'CASH' },
          'organizer-1',
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('checks verified payment count inside transaction and disburses Turn #1 cleanly', async () => {
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'r-1',
        groupId: 'group-1',
        status: 'PENDING',
        recipientId: 'user-1',
        cycleNumber: 1,
        roundNumber: 1,
      });
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        startDate: new Date(),
        organizerId: 'organizer-1',
        contributionAmount: 1000,
        maxMembers: 2,
        allowedPaymentMethods: ['CASH'],
        memberships: [
          { userId: 'user-1', position: 1, user: { name: 'Member 1' } },
          { userId: 'user-2', position: 2, user: { name: 'Member 2' } },
        ],
      });
      paymentsRepository.findCurrentRoundByGroupId.mockResolvedValue({
        id: 'r-1',
      });
      paymentsRepository.findVerifiedPaymentsByRoundId.mockResolvedValue([
        { userId: 'user-1' },
      ]);

      await expect(
        payoutService.disbursePayout(
          { roundId: 'r-1', paymentMethod: 'CASH' },
          'organizer-1',
        ),
      ).rejects.toThrow(BadRequestException);

      paymentsRepository.findVerifiedPaymentsByRoundId.mockResolvedValue([
        { userId: 'user-1' },
        { userId: 'user-2' },
      ]);
      paymentsRepository.transitionRoundStatus.mockResolvedValue({
        id: 'r-1',
        status: 'DISBURSED',
      });

      const result = await payoutService.disbursePayout(
        {
          roundId: 'r-1',
          paymentMethod: 'CASH',
          referenceNumber: 'SECRET-DISB-REF',
        },
        'organizer-1',
      );

      expect(result.round.status).toBe('DISBURSED');
      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          activityType: 'PAYOUT_DISBURSED',
          description: expect.not.stringContaining('SECRET-DISB-REF'),
        }),
        expect.anything(),
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
    });
  });

  describe('confirmPayoutReceipt', () => {
    it('locks group before transitioning round and batches next-turn notifications via createNotificationsMany', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        name: 'Test Group',
        startDate: new Date(),
        organizerId: 'organizer-1',
        contributionAmount: 1000,
        maxMembers: 2,
        cycleDuration: 2,
        memberships: [
          {
            userId: 'user-1',
            position: 1,
            user: { id: 'user-1', name: 'Recipient' },
          },
          {
            userId: 'member-2',
            position: 2,
            user: { id: 'member-2', name: 'Member Two' },
          },
        ],
      });
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        recipientId: 'user-1',
        cycleNumber: 1,
        status: 'DISBURSED',
        roundNumber: 1,
      });
      paymentsRepository.transitionRoundStatus.mockResolvedValue({
        id: 'round-1',
        status: 'RECEIVED',
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'RECEIVED',
          _count: { payments: 2 },
        },
        {
          id: 'round-2',
          cycleNumber: 1,
          roundNumber: 2,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);

      await payoutService.confirmPayoutReceipt(
        { roundId: 'round-1', notes: 'PRIVATE-RECEIPT-NOTE' },
        'user-1',
      );

      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          activityType: 'PAYOUT_RECEIVED',
          description: expect.not.stringContaining('PRIVATE-RECEIPT-NOTE'),
        }),
        expect.anything(),
      );

      expect(paymentsRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
      );
      expect(
        paymentsRepository.lockGroupForUpdate.mock.invocationCallOrder[0],
      ).toBeLessThan(
        paymentsRepository.transitionRoundStatus.mock.invocationCallOrder[0],
      );
      expect(
        paymentsRepository.findRoundsWithVerifiedPaymentCounts,
      ).toHaveBeenCalledWith('group-1', expect.anything());
      expect(notificationsService.createNotificationsMany).toHaveBeenCalledWith(
        [
          {
            userId: 'member-2',
            groupId: 'group-1',
            notificationType: 'PAYOUT',
            description: 'Turn #2 (Cycle 1) contributions are now open.',
          },
        ],
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
    });

    it('withholds Cycle 2 open notification when earlier Cycle 1 round is still DISBURSED, then opens Cycle 2 once final Cycle 1 receipt confirms', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        name: 'Multi Cycle Group',
        startDate: new Date(),
        organizerId: 'organizer-1',
        organizerFeeAmount: 0,
        contributionAmount: 1000,
        maxMembers: 3,
        cycleDuration: 2,
        memberships: [
          { userId: 'u1', position: 1, user: { id: 'u1', name: 'Member 1' } },
          { userId: 'u2', position: 2, user: { id: 'u2', name: 'Member 2' } },
          { userId: 'u3', position: 3, user: { id: 'u3', name: 'Member 3' } },
        ],
      });
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'c1-r3',
        groupId: 'group-1',
        recipientId: 'u3',
        cycleNumber: 1,
        roundNumber: 3,
        status: 'DISBURSED',
      });
      paymentsRepository.transitionRoundStatus.mockResolvedValue({
        id: 'c1-r3',
        status: 'RECEIVED',
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValueOnce(
        [
          {
            id: 'c1-r1',
            cycleNumber: 1,
            roundNumber: 1,
            status: 'DISBURSED',
            _count: { payments: 3 },
          },
          {
            id: 'c1-r2',
            cycleNumber: 1,
            roundNumber: 2,
            status: 'RECEIVED',
            _count: { payments: 3 },
          },
          {
            id: 'c1-r3',
            cycleNumber: 1,
            roundNumber: 3,
            status: 'RECEIVED',
            _count: { payments: 3 },
          },
          {
            id: 'c2-r1',
            cycleNumber: 2,
            roundNumber: 1,
            status: 'PENDING',
            _count: { payments: 0 },
          },
        ],
      );
      paymentsRepository.findGroupCompletionState.mockResolvedValue({
        startDate: new Date(),
        organizerId: 'organizer-1',
        organizerFeeAmount: 0,
        maxMembers: 3,
        cycleDuration: 2,
        memberships: [{ userId: 'u1' }, { userId: 'u2' }, { userId: 'u3' }],
        payments: [],
        rounds: [
          { status: 'DISBURSED' },
          { status: 'RECEIVED' },
          { status: 'RECEIVED' },
          { status: 'PENDING' },
          { status: 'PENDING' },
          { status: 'PENDING' },
        ],
      });

      await payoutService.confirmPayoutReceipt({ roundId: 'c1-r3' }, 'u3');

      expect(
        notificationsService.createNotificationsMany,
      ).not.toHaveBeenCalled();
      expect(activityService.createActivity).toHaveBeenCalledTimes(1);

      jest.clearAllMocks();
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'c1-r1',
        groupId: 'group-1',
        recipientId: 'u1',
        cycleNumber: 1,
        roundNumber: 1,
        status: 'DISBURSED',
      });
      paymentsRepository.transitionRoundStatus.mockResolvedValue({
        id: 'c1-r1',
        status: 'RECEIVED',
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValueOnce(
        [
          {
            id: 'c1-r1',
            cycleNumber: 1,
            roundNumber: 1,
            status: 'RECEIVED',
            _count: { payments: 3 },
          },
          {
            id: 'c1-r2',
            cycleNumber: 1,
            roundNumber: 2,
            status: 'RECEIVED',
            _count: { payments: 3 },
          },
          {
            id: 'c1-r3',
            cycleNumber: 1,
            roundNumber: 3,
            status: 'RECEIVED',
            _count: { payments: 3 },
          },
          {
            id: 'c2-r1',
            cycleNumber: 2,
            roundNumber: 1,
            status: 'PENDING',
            _count: { payments: 0 },
          },
        ],
      );

      await payoutService.confirmPayoutReceipt({ roundId: 'c1-r1' }, 'u1');

      expect(notificationsService.createNotificationsMany).toHaveBeenCalledWith(
        [
          {
            userId: 'u2',
            groupId: 'group-1',
            notificationType: 'PAYOUT',
            description: 'Turn #1 (Cycle 2) contributions are now open.',
          },
          {
            userId: 'u3',
            groupId: 'group-1',
            notificationType: 'PAYOUT',
            description: 'Turn #1 (Cycle 2) contributions are now open.',
          },
        ],
      );
    });

    it('logs CYCLE_CLOSED and notifies all members when final round completes the group', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        name: 'Alpha Circle',
        startDate: new Date(),
        organizerId: 'organizer-1',
        organizerFeeAmount: 0,
        contributionAmount: 1000,
        maxMembers: 2,
        cycleDuration: 1,
        memberships: [
          {
            userId: 'organizer-1',
            position: 1,
            user: { id: 'organizer-1', name: 'Organizer' },
          },
          {
            userId: 'member-2',
            position: 2,
            user: { id: 'member-2', name: 'Member Two' },
          },
        ],
      });
      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-2',
        groupId: 'group-1',
        recipientId: 'member-2',
        cycleNumber: 1,
        roundNumber: 2,
        status: 'DISBURSED',
      });
      paymentsRepository.transitionRoundStatus.mockResolvedValue({
        id: 'round-2',
        status: 'RECEIVED',
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValueOnce(
        [
          {
            id: 'round-1',
            cycleNumber: 1,
            roundNumber: 1,
            status: 'RECEIVED',
            _count: { payments: 2 },
          },
          {
            id: 'round-2',
            cycleNumber: 1,
            roundNumber: 2,
            status: 'RECEIVED',
            _count: { payments: 2 },
          },
        ],
      );
      paymentsRepository.findGroupCompletionState.mockResolvedValue({
        startDate: new Date(),
        organizerId: 'organizer-1',
        organizerFeeAmount: 0,
        maxMembers: 2,
        cycleDuration: 1,
        memberships: [{ userId: 'organizer-1' }, { userId: 'member-2' }],
        payments: [
          { status: 'VERIFIED', userId: 'organizer-1', organizerFeeAmount: 0 },
          { status: 'VERIFIED', userId: 'member-2', organizerFeeAmount: 0 },
          { status: 'VERIFIED', userId: 'organizer-1', organizerFeeAmount: 0 },
          { status: 'VERIFIED', userId: 'member-2', organizerFeeAmount: 0 },
        ],
        rounds: [{ status: 'RECEIVED' }, { status: 'RECEIVED' }],
      });

      await payoutService.confirmPayoutReceipt(
        { roundId: 'round-2' },
        'member-2',
      );

      expect(activityService.createActivity).toHaveBeenCalledWith(
        expect.objectContaining({
          activityType: 'CYCLE_CLOSED',
        }),
        expect.anything(),
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(2);
      expect(notificationsService.createNotificationsMany).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            userId: 'organizer-1',
            groupId: 'group-1',
          }),
          expect.objectContaining({ userId: 'member-2', groupId: 'group-1' }),
        ]),
      );
    });
  });

  describe('getPendingPayments', () => {
    it('enforces organizer access when filtering by groupId', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
      });

      await expect(
        scheduleService.getPendingPayments('group-1', 'member-1'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getNearestUnpaidContribution', () => {
    it('uses actual member count, handles null dates without hiding real dates, and counts manager-only groups', async () => {
      paymentsRepository.findUserActiveGroupsWithMemberships.mockResolvedValue([
        {
          id: 'group-null-date',
          name: 'Null Target',
          contributionAmount: 500,
          maxMembers: 10,
          startDate: new Date(),
          cycleDuration: 1,
          organizerId: 'other-org',
          organizerFeeAmount: 0,
          memberships: [
            { userId: 'user-1', position: 1 },
            { userId: 'user-2', position: 2 },
            { userId: 'user-3', position: 3 },
          ],
          payments: [],
          rounds: [
            {
              id: 'r-null',
              cycleNumber: 1,
              roundNumber: 1,
              status: 'PENDING',
              recipientId: 'user-1',
              targetDate: null,
            },
          ],
        },
        {
          id: 'group-real-date',
          name: 'Savings Group A',
          contributionAmount: 1000,
          maxMembers: 10,
          startDate: new Date(),
          cycleDuration: 1,
          organizerId: 'other-org',
          organizerFeeAmount: 0,
          memberships: [
            { userId: 'user-1', position: 1 },
            { userId: 'user-2', position: 2 },
            { userId: 'user-3', position: 3 },
          ],
          payments: [],
          rounds: [
            {
              id: 'r-real',
              cycleNumber: 1,
              roundNumber: 1,
              status: 'PENDING',
              recipientId: 'user-1',
              targetDate: '2026-08-01T00:00:00.000Z',
            },
          ],
        },
        {
          id: 'group-managed-only',
          name: 'Managed Group',
          contributionAmount: 2000,
          maxMembers: 5,
          startDate: new Date(),
          cycleDuration: 1,
          organizerId: 'user-1',
          organizerFeeAmount: 50,
          memberships: [
            { userId: 'm1', position: 1 },
            { userId: 'm2', position: 2 },
            { userId: 'm3', position: 3 },
          ],
          payments: [],
          rounds: [
            {
              id: 'r-m1',
              cycleNumber: 1,
              roundNumber: 1,
              status: 'PENDING',
              recipientId: 'm1',
              targetDate: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ]);

      const result =
        await scheduleService.getNearestUnpaidContribution('user-1');

      expect(result.activeGroupsCount).toBe(3);
      expect(result.dueGroupId).toBe('group-real-date');
      expect(result.nearestDueDate).toBe('2026-08-01T00:00:00.000Z');
      expect(result.nextPayoutAmount).toBe(3000);
      expect(result.nextPayoutGroupId).toBe('group-real-date');
    });

    it('signs proofUrl and rejectionProofUrl on getPendingPayments', async () => {
      const proofKey =
        'groups/member-1/payment-proof/11111111-1111-4111-8111-111111111111.jpg';
      paymentsRepository.findPendingPaymentsByOrganizerId.mockResolvedValue([
        {
          id: 'pay-1',
          proofUrl: proofKey,
          rejectionProofUrl: null,
        },
      ]);

      const pending = await scheduleService.getPendingPayments(
        undefined,
        'org-1',
      );

      expect(pending[0].proofUrl).toBe(`https://signed.example/${proofKey}`);
      expect(pending[0].rejectionProofUrl).toBeNull();
    });
  });

  describe('S3 object validation and cleanup on resubmission', () => {
    it('validates new proof key and deletes old proofUrl and rejectionProofUrl after commit', async () => {
      const oldProofKey =
        'groups/member-1/payment-proof/11111111-1111-4111-8111-111111111111.jpg';
      const oldRejectionKey =
        'groups/org-1/rejection-proof/22222222-2222-4222-8222-222222222222.jpg';
      const newProofKey =
        'groups/member-1/payment-proof/33333333-3333-4333-8333-333333333333.jpg';

      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        cycleNumber: 1,
        roundNumber: 1,
        status: 'PENDING',
        targetDate: new Date('2026-12-31T00:00:00.000Z'),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        contributionAmount: 1000,
        maxMembers: 3,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['E_WALLET'],
        memberships: [
          { userId: 'member-1' },
          { userId: 'member-2' },
          { userId: 'org-1' },
        ],
      });
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        user: { id: 'member-1', name: 'Member 1' },
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue({
        id: 'pay-1',
        status: 'REJECTED',
        proofUrl: oldProofKey,
        rejectionProofUrl: oldRejectionKey,
        createdAt: new Date('2026-12-05T00:00:00.000Z'),
      });
      paymentsRepository.resubmitPaymentRecord.mockResolvedValue({
        id: 'pay-1',
        proofUrl: newProofKey,
        status: 'PENDING',
      });

      await submissionService.submitPayment(
        {
          roundId: 'round-1',
          paymentMethod: 'E_WALLET',
          referenceNumber: 'REF-NEW',
          proofUrl: newProofKey,
        },
        'member-1',
      );

      expect(uploadsService.validateUploadedImage).toHaveBeenCalledWith(
        newProofKey,
        'member-1',
        'payment-proof',
      );
      expect(s3Service.deleteObjectSafely).toHaveBeenCalledWith(oldProofKey);
      expect(s3Service.deleteObjectSafely).toHaveBeenCalledWith(
        oldRejectionKey,
      );
    });

    it('does not delete a shared proof file still used by another verified payment when a rejected payment is resubmitted', async () => {
      const proofA =
        'groups/member-1/payment-proof/11111111-1111-4111-8111-111111111111.jpg';
      const proofB =
        'groups/member-1/payment-proof/22222222-2222-4222-8222-222222222222.jpg';
      const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
      const s3Objects = new Map<string, Uint8Array>([
        [proofA, jpegBytes],
        [proofB, jpegBytes],
      ]);

      const group = {
        id: 'group-1',
        organizerId: 'org-1',
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        contributionAmount: 1000,
        maxMembers: 1,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['E_WALLET'],
        memberships: [
          {
            userId: 'member-1',
            groupId: 'group-1',
            user: { id: 'member-1', name: 'Member 1' },
          },
        ],
      };

      const rounds = [
        {
          id: 'round-1',
          groupId: 'group-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          targetDate: new Date('2026-12-31T00:00:00.000Z'),
        },
        {
          id: 'round-2',
          groupId: 'group-1',
          cycleNumber: 1,
          roundNumber: 2,
          status: 'PENDING',
          targetDate: new Date('2027-01-31T00:00:00.000Z'),
        },
      ];

      type StoredPayment = {
        id: string;
        groupId: string;
        roundId: string;
        userId: string;
        paymentMethod: string;
        baseAmount: number;
        penaltyAmount: number;
        organizerFeeAmount: number;
        totalAmount: number;
        referenceNumber?: string | null;
        proofUrl: string | null;
        status: string;
        verificationSource?: string | null;
        verifiedAt?: Date | null;
        rejectionReason?: string | null;
        rejectionProofUrl?: string | null;
        createdAt: Date;
        updatedAt: Date;
      };

      type CreatePaymentInput = {
        groupId: string;
        roundId: string;
        userId: string;
        paymentMethod: string;
        baseAmount: number;
        penaltyAmount: number;
        organizerFeeAmount?: number;
        totalAmount: number;
        referenceNumber?: string | null;
        proofUrl?: string | null;
        status: string;
        verificationSource?: string | null;
        verifiedAt?: Date | null;
        rejectionReason?: string | null;
        rejectionProofUrl?: string | null;
      };

      const payments: StoredPayment[] = [];
      let tick = new Date('2026-12-05T00:00:00.000Z').getTime();

      const localPrisma = {
        $queryRaw: jest.fn().mockResolvedValue([]),
        $transaction: jest.fn(
          async (cb: (tx: unknown) => Promise<unknown>): Promise<unknown> =>
            cb(localPrisma),
        ),
        group: {
          findUnique: jest.fn(async ({ where }: { where: { id: string } }) =>
            where.id === group.id ? group : null,
          ),
        },
        membership: {
          findUnique: jest.fn(
            async ({
              where,
            }: {
              where: { userId_groupId: { userId: string; groupId: string } };
            }) =>
              group.memberships.find(
                (m) =>
                  m.userId === where.userId_groupId.userId &&
                  m.groupId === where.userId_groupId.groupId,
              ) ?? null,
          ),
        },
        round: {
          findUnique: jest.fn(
            async ({ where }: { where: { id: string } }) =>
              rounds.find((r) => r.id === where.id) ?? null,
          ),
          findMany: jest.fn(async ({ where }: { where: { groupId: string } }) =>
            rounds
              .filter((r) => r.groupId === where.groupId)
              .map((r) => ({
                ...r,
                _count: {
                  payments: payments.filter(
                    (p) => p.roundId === r.id && p.status === 'VERIFIED',
                  ).length,
                },
              })),
          ),
        },
        payment: {
          create: jest.fn(async ({ data }: { data: CreatePaymentInput }) => {
            tick += 1000;
            const now = new Date(tick);
            const created: StoredPayment = {
              id: `pay-${payments.length + 1}`,
              groupId: data.groupId,
              roundId: data.roundId,
              userId: data.userId,
              paymentMethod: data.paymentMethod,
              baseAmount: data.baseAmount,
              penaltyAmount: data.penaltyAmount,
              organizerFeeAmount: data.organizerFeeAmount ?? 0,
              totalAmount: data.totalAmount,
              referenceNumber: data.referenceNumber ?? null,
              proofUrl: data.proofUrl ?? null,
              status: data.status,
              verificationSource: data.verificationSource ?? null,
              verifiedAt: data.verifiedAt ?? null,
              rejectionReason: data.rejectionReason ?? null,
              rejectionProofUrl: data.rejectionProofUrl ?? null,
              createdAt: now,
              updatedAt: now,
            };
            payments.push(created);
            return { ...created };
          }),
          findFirst: jest.fn(
            async ({
              where,
            }: {
              where: {
                id?: { not: string };
                groupId?: string;
                roundId?: string;
                userId?: string;
                status?: string;
                organizerFeeAmount?: { gt: number };
                OR?: Array<{ proofUrl?: string; rejectionProofUrl?: string }>;
              };
            }) => {
              const found = payments.find(
                (p) =>
                  (where.id?.not === undefined || p.id !== where.id.not) &&
                  (where.groupId === undefined ||
                    p.groupId === where.groupId) &&
                  (where.roundId === undefined ||
                    p.roundId === where.roundId) &&
                  (where.userId === undefined || p.userId === where.userId) &&
                  (where.status === undefined || p.status === where.status) &&
                  (where.organizerFeeAmount === undefined ||
                    p.organizerFeeAmount > where.organizerFeeAmount.gt) &&
                  (where.OR === undefined ||
                    where.OR.some(
                      (clause) =>
                        (clause.proofUrl !== undefined &&
                          p.proofUrl === clause.proofUrl) ||
                        (clause.rejectionProofUrl !== undefined &&
                          p.rejectionProofUrl === clause.rejectionProofUrl),
                    )),
              );
              return found ? { ...found } : null;
            },
          ),
          findUnique: jest.fn(
            async ({
              where,
              include,
            }: {
              where: { id: string };
              include?: unknown;
            }) => {
              const found = payments.find((p) => p.id === where.id);
              if (!found) return null;
              if (!include) return { ...found };
              return {
                ...found,
                group: { id: group.id, organizerId: group.organizerId },
                user: { id: 'member-1', name: 'Member 1' },
                round: rounds.find((r) => r.id === found.roundId) ?? null,
              };
            },
          ),
          updateMany: jest.fn(
            async ({
              where,
              data,
            }: {
              where: {
                id: string;
                status: string | { in: string[] };
                updatedAt?: Date;
              };
              data: Partial<StoredPayment>;
            }) => {
              const found = payments.find((p) => {
                if (p.id !== where.id) return false;
                const statusMatches =
                  typeof where.status === 'string'
                    ? p.status === where.status
                    : where.status.in.includes(p.status);
                const updatedAtMatches =
                  !where.updatedAt ||
                  p.updatedAt.getTime() === where.updatedAt.getTime();
                return statusMatches && updatedAtMatches;
              });
              if (!found) return { count: 0 };
              tick += 1000;
              Object.assign(found, data, { updatedAt: new Date(tick) });
              return { count: 1 };
            },
          ),
        },
      };

      const localS3Service = {
        headObject: jest.fn(async (key: string) => {
          const obj = s3Objects.get(key);
          if (!obj) throw new Error('NotFound');
          return { ContentType: 'image/jpeg', ContentLength: obj.length };
        }),
        readObjectHeaderBytes: jest.fn(
          async (key: string, byteCount = 12) =>
            s3Objects.get(key)?.slice(0, byteCount) ?? new Uint8Array(),
        ),
        deleteObjectSafely: jest.fn(async (key: string | null | undefined) => {
          if (key) s3Objects.delete(key);
        }),
      };

      const localModule = await Test.createTestingModule({
        providers: [
          PaymentsSubmissionService,
          PaymentsRepository,
          UploadsService,
          { provide: PrismaService, useValue: localPrisma },
          { provide: S3Service, useValue: localS3Service },
          { provide: ActivityService, useValue: activityService },
          { provide: NotificationsService, useValue: notificationsService },
        ],
      }).compile();

      const localSubmissionService = localModule.get(PaymentsSubmissionService);

      const payment1 = await localSubmissionService.submitPayment(
        {
          roundId: 'round-1',
          paymentMethod: 'E_WALLET',
          referenceNumber: 'REF-PAY-1',
          proofUrl: proofA,
        },
        'member-1',
      );
      await localSubmissionService.verifyPayment(payment1.payment.id, 'org-1');

      const payment2 = {
        payment: await localPrisma.payment.create({
          data: {
            groupId: 'group-1',
            roundId: 'round-2',
            userId: 'member-1',
            paymentMethod: 'E_WALLET',
            baseAmount: 1000,
            penaltyAmount: 0,
            organizerFeeAmount: 0,
            totalAmount: 1000,
            referenceNumber: 'REF-PAY-2',
            proofUrl: proofA,
            status: 'PENDING',
          },
        }),
      };
      await localSubmissionService.rejectPayment(
        payment2.payment.id,
        { rejectionReason: 'Receipt belongs to previous round' },
        'org-1',
      );

      await localSubmissionService.submitPayment(
        {
          roundId: 'round-2',
          paymentMethod: 'E_WALLET',
          referenceNumber: 'REF-PAY-2B',
          proofUrl: proofB,
        },
        'member-1',
      );

      expect(payments).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: payment1.payment.id,
            status: 'VERIFIED',
            proofUrl: proofA,
          }),
          expect.objectContaining({
            id: payment2.payment.id,
            status: 'PENDING',
            proofUrl: proofB,
          }),
        ]),
      );
      expect(localS3Service.deleteObjectSafely).not.toHaveBeenCalledWith(
        proofA,
      );
    });

    it('rejects reusing a proof key already used by another payment for both payment and rejection proofs', async () => {
      const reusedProofKey =
        'groups/member-1/payment-proof/11111111-1111-4111-8111-111111111111.jpg';
      const reusedRejectionKey =
        'groups/org-1/rejection-proof/22222222-2222-4222-8222-222222222222.jpg';

      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-2',
        groupId: 'group-1',
        cycleNumber: 1,
        roundNumber: 2,
        status: 'PENDING',
        targetDate: new Date('2027-01-31T00:00:00.000Z'),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        contributionAmount: 1000,
        maxMembers: 1,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['E_WALLET'],
        memberships: [{ userId: 'member-1' }],
      });
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        user: { id: 'member-1', name: 'Member 1' },
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-2',
          cycleNumber: 1,
          roundNumber: 2,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue(null);
      paymentsRepository.hasPaymentWithProofKey.mockResolvedValueOnce(true);

      await expect(
        submissionService.submitPayment(
          {
            roundId: 'round-2',
            paymentMethod: 'E_WALLET',
            referenceNumber: 'REF-REUSED',
            proofUrl: reusedProofKey,
          },
          'member-1',
        ),
      ).rejects.toThrow(ConflictException);
      expect(paymentsRepository.hasPaymentWithProofKey).toHaveBeenCalledWith(
        reusedProofKey,
        undefined,
        expect.anything(),
      );
      expect(paymentsRepository.createPayment).not.toHaveBeenCalled();
      expect(paymentsRepository.resubmitPaymentRecord).not.toHaveBeenCalled();
      expect(s3Service.deleteObjectSafely).not.toHaveBeenCalled();

      paymentsRepository.findPaymentById.mockResolvedValue({
        id: 'pay-2',
        userId: 'member-1',
        groupId: 'group-1',
        totalAmount: 1000,
        status: 'PENDING',
        updatedAt: new Date('2026-12-05T00:00:00.000Z'),
        group: { organizerId: 'org-1' },
        user: { name: 'Member 1' },
        round: { cycleNumber: 1, roundNumber: 2 },
      });
      paymentsRepository.hasPaymentWithProofKey.mockResolvedValueOnce(true);

      await expect(
        submissionService.rejectPayment(
          'pay-2',
          {
            rejectionReason: 'Duplicate rejection screenshot',
            rejectionProofUrl: reusedRejectionKey,
          },
          'org-1',
        ),
      ).rejects.toThrow(ConflictException);
      expect(paymentsRepository.hasPaymentWithProofKey).toHaveBeenCalledWith(
        reusedRejectionKey,
        'pay-2',
        expect.anything(),
      );
      expect(
        paymentsRepository.updatePaymentStatusRejected,
      ).not.toHaveBeenCalled();
    });

    it('does not delete previous rejectionProofUrl on resubmission when another payment still references it', async () => {
      const oldProofKey =
        'groups/member-1/payment-proof/11111111-1111-4111-8111-111111111111.jpg';
      const sharedRejectionKey =
        'groups/org-1/rejection-proof/22222222-2222-4222-8222-222222222222.jpg';
      const newProofKey =
        'groups/member-1/payment-proof/33333333-3333-4333-8333-333333333333.jpg';

      paymentsRepository.findRoundByRoundId.mockResolvedValue({
        id: 'round-1',
        groupId: 'group-1',
        cycleNumber: 1,
        roundNumber: 1,
        status: 'PENDING',
        targetDate: new Date('2026-12-31T00:00:00.000Z'),
      });
      paymentsRepository.findGroupByGroupId.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        startDate: new Date('2026-12-01T00:00:00.000Z'),
        contributionAmount: 1000,
        maxMembers: 1,
        gracePeriodDays: 0,
        latePenaltyAmount: 0,
        organizerFeeAmount: 0,
        allowedPaymentMethods: ['E_WALLET'],
        memberships: [{ userId: 'member-1' }],
      });
      paymentsRepository.findMembership.mockResolvedValue({
        userId: 'member-1',
        user: { id: 'member-1', name: 'Member 1' },
      });
      paymentsRepository.findRoundsWithVerifiedPaymentCounts.mockResolvedValue([
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: 'PENDING',
          _count: { payments: 0 },
        },
      ]);
      paymentsRepository.findPaymentByGroupRoundAndUser.mockResolvedValue({
        id: 'pay-2',
        status: 'REJECTED',
        proofUrl: oldProofKey,
        rejectionProofUrl: sharedRejectionKey,
        createdAt: new Date('2026-12-05T00:00:00.000Z'),
      });
      paymentsRepository.resubmitPaymentRecord.mockResolvedValue({
        id: 'pay-2',
        proofUrl: newProofKey,
        status: 'PENDING',
      });
      paymentsRepository.hasPaymentWithProofKey.mockImplementation(
        async (key: string) => key === sharedRejectionKey,
      );

      await submissionService.submitPayment(
        {
          roundId: 'round-1',
          paymentMethod: 'E_WALLET',
          referenceNumber: 'REF-NEW',
          proofUrl: newProofKey,
        },
        'member-1',
      );

      expect(s3Service.deleteObjectSafely).toHaveBeenCalledWith(oldProofKey);
      expect(s3Service.deleteObjectSafely).not.toHaveBeenCalledWith(
        sharedRejectionKey,
      );
    });
  });
});
