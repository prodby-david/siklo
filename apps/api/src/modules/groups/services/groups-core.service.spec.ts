import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { GroupsCoreService } from './groups-core.service';
import { GroupsRepository } from '../groups.repository';
import { PrismaService } from '@/database/prisma.service';
import { ActivityService } from '../../activity/activity.service';
import { S3Service } from '@/infrastructure/s3/s3.service';

jest.mock('@/commons/utils/generateInviteCode', () => ({
  __esModule: true,
  default: jest.fn(() => 'ABC123DEF456'),
}));

describe('GroupsCoreService', () => {
  let service: GroupsCoreService;
  let groupsRepository: {
    lockGroupForUpdate: jest.Mock;
    lockUserForUpdate: jest.Mock;
    findGroupByName: jest.Mock;
    getUserGroup: jest.Mock;
    getGroupById: jest.Mock;
    findGroupAccessSummary: jest.Mock;
    createMembership: jest.Mock;
    updateGroup: jest.Mock;
    findGroupForInvite: jest.Mock;
    findOwnedGroupsForPlanLimit: jest.Mock;
    findUserMembershipsForGroupLimit: jest.Mock;
  };
  let activityService: {
    createActivity: jest.Mock;
    broadcastActivity: jest.Mock;
  };
  let prisma: {
    $transaction: jest.Mock;
    user: { findUnique: jest.Mock };
  };
  let s3Service: {
    signOptionalKey: jest.Mock;
  };

  beforeEach(async () => {
    groupsRepository = {
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
      lockUserForUpdate: jest.fn().mockResolvedValue([]),
      findGroupByName: jest.fn(),
      getUserGroup: jest.fn(),
      getGroupById: jest.fn(),
      findGroupAccessSummary: jest.fn(),
      createMembership: jest.fn(),
      updateGroup: jest.fn(),
      findGroupForInvite: jest.fn(),
      findOwnedGroupsForPlanLimit: jest.fn().mockResolvedValue([]),
      findUserMembershipsForGroupLimit: jest.fn().mockResolvedValue([]),
    };

    activityService = {
      createActivity: jest
        .fn()
        .mockResolvedValue({ id: 'act-1', groupId: 'group-1' }),
      broadcastActivity: jest.fn(),
    };

    prisma = {
      $transaction: jest.fn(),
      user: {
        findUnique: jest.fn(),
      },
    };

    s3Service = {
      signOptionalKey: jest.fn(async (key: string | null | undefined) =>
        key ? `https://signed.example/${key}` : null,
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsCoreService,
        { provide: GroupsRepository, useValue: groupsRepository },
        { provide: ActivityService, useValue: activityService },
        { provide: PrismaService, useValue: prisma },
        { provide: S3Service, useValue: s3Service },
      ],
    }).compile();

    service = module.get<GroupsCoreService>(GroupsCoreService);
  });

  describe('createGroup', () => {
    const baseDto = {
      name: 'Core Test Group',
      description: 'Test Description',
      contributionAmount: 1000,
      billingCycle: 'WEEKLY' as const,
      payoutSequence: 'RANDOM' as const,
      cycleDuration: 4,
      maxMembers: 5,
      allowedPaymentMethods: ['E_WALLET' as const],
      gracePeriodDays: 0,
      latePenaltyAmount: 0,
      isOrganizerParticipating: true,
      organizerFeeAmount: 0,
    };

    it('creates a group with startDate: null, locks user, and broadcasts activity post-commit', async () => {
      const userId = 'user-1';
      const mockCreate = jest
        .fn()
        .mockResolvedValue({ id: 'group-1', ...baseDto });

      groupsRepository.findGroupByName.mockResolvedValue(null);
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: { gcashNumber: '09123456789' },
              subscriptionPlan: 'FREE',
            }),
          },
          group: { create: mockCreate },
        }),
      );

      const result = await service.createGroup(baseDto, userId);

      expect(groupsRepository.lockUserForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        userId,
      );
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            startDate: null,
          }),
        }),
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
      expect(result.group.id).toBe('group-1');
    });

    it('enforces FREE plan maxMembersPerGroup (10) and maxActiveOwnedGroups (1)', async () => {
      const userId = 'user-1';
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'FREE',
            }),
          },
        }),
      );

      await expect(
        service.createGroup(
          { ...baseDto, allowedPaymentMethods: ['CASH'], maxMembers: 11 },
          userId,
        ),
      ).rejects.toThrow(ForbiddenException);

      groupsRepository.findOwnedGroupsForPlanLimit.mockResolvedValue([
        {
          startDate: null,
          cycleDuration: 1,
          maxMembers: 3,
          organizerId: userId,
          organizerFeeAmount: 0,
          memberships: [{ userId }],
          payments: [],
          rounds: [],
        },
      ]);

      await expect(
        service.createGroup(
          { ...baseDto, allowedPaymentMethods: ['CASH'], maxMembers: 5 },
          userId,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('ignores completed owned groups for plan limits and forces organizerFeeAmount to 0 if participating', async () => {
      const userId = 'user-1';
      const mockCreate = jest.fn().mockResolvedValue({ id: 'group-2' });

      groupsRepository.findOwnedGroupsForPlanLimit.mockResolvedValue([
        {
          startDate: new Date(),
          cycleDuration: 1,
          maxMembers: 1,
          organizerId: userId,
          organizerFeeAmount: 0,
          memberships: [{ userId }],
          payments: [{ status: 'VERIFIED', userId, organizerFeeAmount: 0 }],
          rounds: [{ status: 'RECEIVED' }],
        },
      ]);
      groupsRepository.findGroupByName.mockResolvedValue(null);

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'FREE',
            }),
          },
          group: { create: mockCreate },
        }),
      );

      await service.createGroup(
        {
          ...baseDto,
          allowedPaymentMethods: ['CASH'],
          isOrganizerParticipating: true,
          organizerFeeAmount: 200,
        },
        userId,
      );

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            organizerFeeAmount: 0,
          }),
        }),
      );
    });

    it('rejects manager-only group when organizerFeeAmount <= 0', async () => {
      const userId = 'user-1';
      groupsRepository.findGroupByName.mockResolvedValue(null);
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'PRO',
            }),
          },
        }),
      );

      await expect(
        service.createGroup(
          {
            ...baseDto,
            allowedPaymentMethods: ['CASH'],
            isOrganizerParticipating: false,
            organizerFeeAmount: 0,
          },
          userId,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects participating organizer who already belongs to 3 active groups', async () => {
      const userId = 'user-1';
      const activeGroup = {
        startDate: null,
        cycleDuration: 1,
        maxMembers: 5,
        organizerId: 'other-org',
        organizerFeeAmount: 0,
        memberships: [{ userId }],
        payments: [],
        rounds: [],
      };

      groupsRepository.findUserMembershipsForGroupLimit.mockResolvedValue([
        { group: activeGroup },
        { group: activeGroup },
        { group: activeGroup },
      ]);
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'PRO',
            }),
          },
        }),
      );

      await expect(
        service.createGroup(
          {
            ...baseDto,
            allowedPaymentMethods: ['CASH'],
            isOrganizerParticipating: true,
            organizerFeeAmount: 0,
          },
          userId,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('ignores completed memberships when checking participating organizer 3-group limit', async () => {
      const userId = 'user-1';
      const mockCreate = jest.fn().mockResolvedValue({ id: 'group-4' });
      const activeGroup = {
        startDate: null,
        cycleDuration: 1,
        maxMembers: 5,
        organizerId: 'other-org',
        organizerFeeAmount: 0,
        memberships: [{ userId }],
        payments: [],
        rounds: [],
      };
      const completedGroup = {
        startDate: new Date(),
        cycleDuration: 1,
        maxMembers: 1,
        organizerId: 'other-org',
        organizerFeeAmount: 0,
        memberships: [{ userId }],
        payments: [{ status: 'VERIFIED', userId, organizerFeeAmount: 0 }],
        rounds: [{ status: 'RECEIVED' }],
      };

      groupsRepository.findUserMembershipsForGroupLimit.mockResolvedValue([
        { group: activeGroup },
        { group: activeGroup },
        { group: completedGroup },
      ]);
      groupsRepository.findGroupByName.mockResolvedValue(null);
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'PRO',
            }),
          },
          group: { create: mockCreate },
        }),
      );

      await service.createGroup(
        {
          ...baseDto,
          allowedPaymentMethods: ['CASH'],
          isOrganizerParticipating: true,
          organizerFeeAmount: 0,
        },
        userId,
      );

      expect(mockCreate).toHaveBeenCalled();
    });

    it('allows manager-only organizer to create a group even with 3 active memberships', async () => {
      const userId = 'user-1';
      const mockCreate = jest.fn().mockResolvedValue({ id: 'group-mgr' });
      const activeGroup = {
        startDate: null,
        cycleDuration: 1,
        maxMembers: 5,
        organizerId: 'other-org',
        organizerFeeAmount: 0,
        memberships: [{ userId }],
        payments: [],
        rounds: [],
      };

      groupsRepository.findUserMembershipsForGroupLimit.mockResolvedValue([
        { group: activeGroup },
        { group: activeGroup },
        { group: activeGroup },
      ]);
      groupsRepository.findGroupByName.mockResolvedValue(null);
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          user: {
            findUnique: jest.fn().mockResolvedValue({
              id: userId,
              paymentAccounts: null,
              subscriptionPlan: 'PRO',
            }),
          },
          group: { create: mockCreate },
        }),
      );

      await service.createGroup(
        {
          ...baseDto,
          allowedPaymentMethods: ['CASH'],
          isOrganizerParticipating: false,
          organizerFeeAmount: 100,
        },
        userId,
      );

      expect(
        groupsRepository.findUserMembershipsForGroupLimit,
      ).not.toHaveBeenCalled();
      expect(mockCreate).toHaveBeenCalled();
    });
  });

  describe('getGroupById', () => {
    it('redacts peer paymentAccounts, receipts, disbursement proofs, and non-organizer inviteCode while preserving own, recipient, and organizer views', async () => {
      groupsRepository.getGroupById.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        inviteCode: 'SECRET123456',
        memberships: [
          {
            userId: 'org-1',
            position: 1,
            user: {
              id: 'org-1',
              name: 'Org',
              avatarUrl: null,
              paymentAccounts: { gcashNumber: '09111111111' },
            },
          },
          {
            userId: 'member-2',
            position: 2,
            user: {
              id: 'member-2',
              name: 'Member 2',
              avatarUrl: null,
              paymentAccounts: { gcashNumber: '09222222222' },
            },
          },
        ],
        rounds: [
          {
            id: 'r-1',
            cycleNumber: 1,
            roundNumber: 1,
            recipientId: 'org-1',
            status: 'RECEIVED',
            disbursementProofUrl:
              'groups/org-1/disbursement-proof/11111111-1111-4111-8111-111111111111.png',
            disbursementReferenceNumber: 'REF-DISB-1',
            receiptNotes: 'Private org note',
          },
          {
            id: 'r-2',
            cycleNumber: 1,
            roundNumber: 2,
            recipientId: 'member-2',
            status: 'DISBURSED',
            disbursementProofUrl:
              'groups/org-1/disbursement-proof/22222222-2222-4222-8222-222222222222.png',
            disbursementReferenceNumber: 'REF-DISB-2',
            receiptNotes: 'Private member-2 note',
          },
        ],
        payments: [
          {
            id: 'p-1',
            roundId: 'r-1',
            userId: 'org-1',
            status: 'VERIFIED',
            proofUrl:
              'groups/org-1/payment-proof/33333333-3333-4333-8333-333333333333.png',
            referenceNumber: 'ORG-REF-1',
            rejectionProofUrl:
              'groups/org-1/rejection-proof/44444444-4444-4444-8444-444444444444.png',
            rejectionReason: 'Unclear photo',
          },
          {
            id: 'p-2',
            roundId: 'r-1',
            userId: 'member-2',
            status: 'REJECTED',
            proofUrl:
              'groups/member-2/payment-proof/55555555-5555-4555-8555-555555555555.png',
            referenceNumber: 'M2-REF-1',
            rejectionProofUrl:
              'groups/org-1/rejection-proof/66666666-6666-4666-8666-666666666666.png',
            rejectionReason: 'Amount mismatch',
          },
        ],
      });

      const asMember2 = await service.getGroupById('group-1', 'member-2');
      expect(asMember2.inviteCode).toBeNull();
      expect(asMember2.memberships[0].user).not.toHaveProperty(
        'paymentAccounts',
      );
      expect(asMember2.memberships[1].user).toHaveProperty('paymentAccounts', {
        gcashNumber: '09222222222',
      });
      expect(asMember2.payments[0]).toMatchObject({
        id: 'p-1',
        proofUrl: null,
        referenceNumber: null,
        rejectionProofUrl: null,
        rejectionReason: null,
      });
      expect(asMember2.payments[1]).toMatchObject({
        id: 'p-2',
        proofUrl:
          'https://signed.example/groups/member-2/payment-proof/55555555-5555-4555-8555-555555555555.png',
        referenceNumber: 'M2-REF-1',
        rejectionProofUrl:
          'https://signed.example/groups/org-1/rejection-proof/66666666-6666-4666-8666-666666666666.png',
        rejectionReason: 'Amount mismatch',
      });
      expect(asMember2.rounds[0]).toMatchObject({
        id: 'r-1',
        disbursementProofUrl: null,
        disbursementReferenceNumber: null,
        receiptNotes: null,
      });
      expect(asMember2.rounds[1]).toMatchObject({
        id: 'r-2',
        disbursementProofUrl:
          'https://signed.example/groups/org-1/disbursement-proof/22222222-2222-4222-8222-222222222222.png',
        disbursementReferenceNumber: 'REF-DISB-2',
        receiptNotes: 'Private member-2 note',
      });
      expect(s3Service.signOptionalKey).not.toHaveBeenCalledWith(
        'groups/org-1/payment-proof/33333333-3333-4333-8333-333333333333.png',
      );
      expect(s3Service.signOptionalKey).not.toHaveBeenCalledWith(
        'groups/org-1/disbursement-proof/11111111-1111-4111-8111-111111111111.png',
      );

      const asOrganizer = await service.getGroupById('group-1', 'org-1');
      expect(asOrganizer.inviteCode).toBe('SECRET123456');
      expect(asOrganizer.memberships[1].user).toHaveProperty(
        'paymentAccounts',
        {
          gcashNumber: '09222222222',
        },
      );
      expect(asOrganizer.payments[1].proofUrl).toBe(
        'https://signed.example/groups/member-2/payment-proof/55555555-5555-4555-8555-555555555555.png',
      );
      expect(asOrganizer.rounds[1].disbursementProofUrl).toBe(
        'https://signed.example/groups/org-1/disbursement-proof/22222222-2222-4222-8222-222222222222.png',
      );
    });
  });

  describe('updateGroup', () => {
    it('validates maxMembers against plan limits and occupied slots and maps P2002 to ConflictException', async () => {
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [{ position: 1 }, { position: 4 }],
            }),
          },
          user: {
            findUnique: jest.fn().mockResolvedValue({
              subscriptionPlan: 'FREE',
              paymentAccounts: null,
            }),
          },
        }),
      );

      await expect(
        service.updateGroup('group-1', { maxMembers: 11 }, 'organizer-1'),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        service.updateGroup('group-1', { maxMembers: 3 }, 'organizer-1'),
      ).rejects.toThrow(ConflictException);

      groupsRepository.updateGroup.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint', {
          code: 'P2002',
          clientVersion: '7.0.0',
        }),
      );

      await expect(
        service.updateGroup('group-1', { name: 'Taken Name' }, 'organizer-1'),
      ).rejects.toThrow(ConflictException);

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: new Date(),
              cycleDuration: 1,
              maxMembers: 1,
              organizerFeeAmount: 0,
              memberships: [{ userId: 'organizer-1', position: 1 }],
              payments: [
                {
                  status: 'VERIFIED',
                  userId: 'organizer-1',
                  organizerFeeAmount: 0,
                },
              ],
              rounds: [{ status: 'RECEIVED' }],
            }),
          },
        }),
      );

      await expect(
        service.updateGroup(
          'group-1',
          { description: 'Post-completion edit' },
          'organizer-1',
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('deleteGroup', () => {
    it('locks group and checks organizer and unstarted status inside transaction', async () => {
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: new Date(),
            }),
          },
        }),
      );

      await expect(
        service.deleteGroup('group-1', 'organizer-1'),
      ).rejects.toThrow(ConflictException);

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [{ userId: 'organizer-1' }, { userId: 'member-2' }],
            }),
          },
        }),
      );

      await expect(
        service.deleteGroup('group-1', 'organizer-1'),
      ).rejects.toThrow(ConflictException);

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue(null),
          },
        }),
      );

      await expect(
        service.deleteGroup('group-1', 'organizer-1'),
      ).rejects.toThrow(NotFoundException);

      const deleteGroupRecord = jest.fn().mockResolvedValue({});
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [{ userId: 'organizer-1' }],
            }),
            delete: deleteGroupRecord,
          },
        }),
      );

      await expect(
        service.deleteGroup('group-1', 'organizer-1'),
      ).resolves.toEqual({ message: 'Group deleted successfully' });
      expect(deleteGroupRecord).toHaveBeenCalledWith({
        where: { id: 'group-1' },
      });

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-2',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [{ userId: 'member-1' }],
            }),
            delete: jest.fn(),
          },
        }),
      );

      await expect(
        service.deleteGroup('group-2', 'organizer-1'),
      ).rejects.toThrow(ConflictException);

      const deleteManagedGroup = jest.fn().mockResolvedValue({});
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-2',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [],
            }),
            delete: deleteManagedGroup,
          },
        }),
      );

      await expect(
        service.deleteGroup('group-2', 'organizer-1'),
      ).resolves.toEqual({ message: 'Group deleted successfully' });
      expect(deleteManagedGroup).toHaveBeenCalledWith({
        where: { id: 'group-2' },
      });
    });
  });

  describe('getUsersGroup', () => {
    const mockGroups = [
      {
        id: 'group-pending',
        name: 'Pending Group',
        organizerId: 'other-org',
        inviteCode: 'SECRET123',
        startDate: null,
        cycleDuration: 1,
        maxMembers: 3,
        rounds: [],
        payments: [],
        memberships: [{ userId: 'user-1' }],
      },
      {
        id: 'group-active',
        name: 'Active Group',
        organizerId: 'user-1',
        inviteCode: 'ORG123',
        startDate: new Date(),
        cycleDuration: 1,
        maxMembers: 3,
        rounds: [{ id: 'r1', cycleNumber: 1, roundNumber: 1, status: 'PAID' }],
        payments: [{ status: 'VERIFIED', userId: 'user-1' }],
        memberships: [{ userId: 'user-1' }],
      },
      {
        id: 'group-completed',
        name: 'Completed Group',
        organizerId: 'other-org',
        inviteCode: null,
        startDate: new Date(),
        cycleDuration: 1,
        maxMembers: 1,
        rounds: [
          { id: 'r1', cycleNumber: 1, roundNumber: 1, status: 'RECEIVED' },
        ],
        payments: [{ status: 'VERIFIED', userId: 'user-1' }],
        memberships: [{ userId: 'user-1' }],
      },
    ];

    it('treats legacy PAID rounds as active and redacts inviteCode for non-organizers', async () => {
      groupsRepository.getUserGroup.mockResolvedValue(mockGroups);

      const pending = await service.getUsersGroup('user-1', 'PENDING');
      const active = await service.getUsersGroup('user-1', 'ACTIVE');
      const completed = await service.getUsersGroup('user-1', 'COMPLETED');

      expect(pending[0].inviteCode).toBeNull();
      expect(active[0].inviteCode).toBe('ORG123');
      expect(active.map((g) => g.id)).toEqual(['group-active']);
      expect(completed.map((g) => g.id)).toEqual(['group-completed']);
    });
  });
});
