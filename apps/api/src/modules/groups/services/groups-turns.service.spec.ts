import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { GroupsTurnsService } from './groups-turns.service';
import { GroupsCoreService } from './groups-core.service';
import { GroupsRepository } from '../groups.repository';
import { PrismaService } from '@/database/prisma.service';
import { ActivityService } from '../../activity/activity.service';

describe('GroupsTurnsService', () => {
  let service: GroupsTurnsService;
  let groupsCoreService: { getGroupAccessSummary: jest.Mock };
  let groupsRepository: { lockGroupForUpdate: jest.Mock };
  let activityService: {
    createActivity: jest.Mock;
    broadcastActivity: jest.Mock;
  };
  let prisma: { $transaction: jest.Mock };

  beforeEach(async () => {
    groupsCoreService = {
      getGroupAccessSummary: jest.fn(),
    };

    groupsRepository = {
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
    };

    activityService = {
      createActivity: jest
        .fn()
        .mockResolvedValue({ id: 'act-1', groupId: 'group-1' }),
      broadcastActivity: jest.fn(),
    };

    prisma = {
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsTurnsService,
        { provide: GroupsCoreService, useValue: groupsCoreService },
        { provide: GroupsRepository, useValue: groupsRepository },
        { provide: ActivityService, useValue: activityService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<GroupsTurnsService>(GroupsTurnsService);
  });

  describe('selectSlot', () => {
    it('throws ForbiddenException when non-participating organizer attempts to pick a slot', async () => {
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'org-1',
              startDate: null,
              payoutSequence: 'FREECHOOSING',
              maxMembers: 5,
              memberships: [{ id: 'm1', userId: 'member-1', position: 1 }],
            }),
          },
        }),
      );

      await expect(service.selectSlot('group-1', 2, 'org-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('returns early without creating duplicate activity when selecting current slot', async () => {
      const membershipUpdate = jest.fn();
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'org-1',
              startDate: null,
              payoutSequence: 'FREECHOOSING',
              maxMembers: 5,
              memberships: [{ id: 'm1', userId: 'member-1', position: 2 }],
            }),
          },
          membership: { update: membershipUpdate },
        }),
      );

      const result = await service.selectSlot('group-1', 2, 'member-1');

      expect(result).toEqual({
        message: 'Slot selected successfully',
        position: 2,
      });
      expect(membershipUpdate).not.toHaveBeenCalled();
      expect(activityService.createActivity).not.toHaveBeenCalled();
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('updates slot, creates activity in tx, broadcasts post-commit, and maps P2002 to ConflictException', async () => {
      const membershipUpdate = jest.fn().mockResolvedValue({});
      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'org-1',
              startDate: null,
              payoutSequence: 'FREECHOOSING',
              maxMembers: 5,
              memberships: [{ id: 'm1', userId: 'member-1', position: 1 }],
            }),
          },
          membership: { update: membershipUpdate },
        }),
      );

      const result = await service.selectSlot('group-1', 3, 'member-1');
      expect(result.position).toBe(3);
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);

      membershipUpdate.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint', {
          code: 'P2002',
          clientVersion: '7.0.0',
        }),
      );

      await expect(
        service.selectSlot('group-1', 4, 'member-1'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('sendAnnouncement', () => {
    it('posts announcement successfully', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
      });

      const result = await service.sendAnnouncement(
        'group-1',
        'Hello group members!',
        'organizer-1',
      );

      expect(result.message).toBe('Announcement posted successfully');
    });

    it('throws ForbiddenException if user is not organizer', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
      });

      await expect(
        service.sendAnnouncement('group-1', 'Hello', 'not-organizer'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ConflictException when group cycle is already complete', async () => {
      groupsCoreService.getGroupAccessSummary.mockResolvedValue({
        id: 'group-1',
        organizerId: 'organizer-1',
        startDate: new Date(),
        cycleDuration: 1,
        maxMembers: 1,
        organizerFeeAmount: 0,
        memberships: [{ userId: 'organizer-1' }],
        payments: [{ status: 'VERIFIED', userId: 'organizer-1' }],
        rounds: [{ status: 'RECEIVED' }],
      });

      await expect(
        service.sendAnnouncement('group-1', 'Cycle done notice', 'organizer-1'),
      ).rejects.toThrow(ConflictException);
      expect(activityService.createActivity).not.toHaveBeenCalled();
    });
  });
});
