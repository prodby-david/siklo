import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import { GroupsCycleService } from './groups-cycle.service';
import { GroupsRepository } from '../groups.repository';
import { PrismaService } from '@/database/prisma.service';
import { ActivityService } from '../../activity/activity.service';
import { NotificationsService } from '../../notifications/notifications.service';

describe('GroupsCycleService', () => {
  let service: GroupsCycleService;
  let groupsRepository: {
    lockGroupForUpdate: jest.Mock;
  };
  let activityService: {
    createActivity: jest.Mock;
    broadcastActivity: jest.Mock;
  };
  let notificationService: {
    createNotificationsMany: jest.Mock;
  };
  let prisma: {
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    groupsRepository = {
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
    };
    activityService = {
      createActivity: jest
        .fn()
        .mockResolvedValue({ id: 'act-1', groupId: 'group-1' }),
      broadcastActivity: jest.fn(),
    };
    notificationService = {
      createNotificationsMany: jest.fn().mockResolvedValue([]),
    };
    prisma = {
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsCycleService,
        { provide: GroupsRepository, useValue: groupsRepository },
        { provide: ActivityService, useValue: activityService },
        { provide: NotificationsService, useValue: notificationService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<GroupsCycleService>(GroupsCycleService);
  });

  describe('startGroupCycle', () => {
    it('compacts sparse positions using positive temp offsets, creates rounds in one createMany, and batches notifications', async () => {
      const groupId = 'group-1';
      const userId = 'organizer-1';
      const membershipUpdate = jest.fn().mockResolvedValue({});
      const roundCreateMany = jest.fn().mockResolvedValue({ count: 3 });
      const inviteUpdateMany = jest.fn().mockResolvedValue({ count: 1 });

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: groupId,
              name: 'Sparse Group',
              organizerId: userId,
              startDate: null,
              payoutSequence: 'FREECHOOSING',
              billingCycle: 'WEEKLY',
              cycleDuration: 1,
              memberships: [
                { id: 'm1', userId: 'u1', position: 1 },
                { id: 'm2', userId: 'u2', position: 3 },
                { id: 'm3', userId: 'u3', position: 5 },
              ],
            }),
            update: jest.fn().mockResolvedValue({
              id: groupId,
              startDate: new Date(),
              inviteCode: null,
            }),
          },
          membership: { update: membershipUpdate },
          round: { createMany: roundCreateMany },
          invite: { updateMany: inviteUpdateMany },
        }),
      );

      const result = await service.startGroupCycle(groupId, userId);

      expect(groupsRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        groupId,
      );
      expect(result.startDate).toBeDefined();

      const updateCalls = membershipUpdate.mock.calls.map(
        (call) => call[0].data.position as number,
      );
      expect(updateCalls.every((pos) => pos >= 1)).toBe(true);
      expect(updateCalls.slice(3)).toEqual([1, 2, 3]);

      expect(roundCreateMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            cycleNumber: 1,
            roundNumber: 1,
            recipientId: 'u1',
          }),
          expect.objectContaining({
            cycleNumber: 1,
            roundNumber: 2,
            recipientId: 'u2',
          }),
          expect.objectContaining({
            cycleNumber: 1,
            roundNumber: 3,
            recipientId: 'u3',
          }),
        ],
      });
      expect(inviteUpdateMany).toHaveBeenCalledWith({
        where: { groupId, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
      expect(notificationService.createNotificationsMany).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ userId: 'u1', groupId }),
          expect.objectContaining({ userId: 'u2', groupId }),
          expect.objectContaining({ userId: 'u3', groupId }),
        ]),
      );
    });

    it('throws ForbiddenException if caller is not organizer', async () => {
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [],
            }),
          },
        }),
      );

      await expect(
        service.startGroupCycle('group-1', 'member-1'),
      ).rejects.toThrow(ForbiddenException);
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('throws ConflictException when fewer than 3 members joined', async () => {
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [
                { id: 'm1', userId: 'u1', position: 1 },
                { id: 'm2', userId: 'u2', position: 2 },
              ],
            }),
          },
        }),
      );

      await expect(
        service.startGroupCycle('group-1', 'organizer-1'),
      ).rejects.toThrow(ConflictException);
    });
  });
});
