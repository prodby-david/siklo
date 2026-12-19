import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { GroupsMembersService } from './groups-members.service';
import { GroupsRepository } from '../groups.repository';
import { PrismaService } from '@/database/prisma.service';
import { ActivityService } from '../../activity/activity.service';
import { WebsocketService } from '../../websocket/websocket.service';

describe('GroupsMembersService', () => {
  let service: GroupsMembersService;
  let groupsRepository: {
    lockUserForUpdate: jest.Mock;
    lockGroupForUpdate: jest.Mock;
    findGroupByInviteCode: jest.Mock;
    findGroupForMembershipJoin: jest.Mock;
    findUserMembershipsForGroupLimit: jest.Mock;
    createMembership: jest.Mock;
  };
  let activityService: {
    createActivity: jest.Mock;
    broadcastActivity: jest.Mock;
  };
  let websocketService: { evictUserFromGroup: jest.Mock };
  let prisma: { $transaction: jest.Mock };

  beforeEach(async () => {
    groupsRepository = {
      lockUserForUpdate: jest.fn().mockResolvedValue([]),
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
      findGroupByInviteCode: jest.fn(),
      findGroupForMembershipJoin: jest.fn(),
      findUserMembershipsForGroupLimit: jest.fn().mockResolvedValue([]),
      createMembership: jest.fn().mockResolvedValue({}),
    };

    activityService = {
      createActivity: jest
        .fn()
        .mockResolvedValue({ id: 'act-1', groupId: 'group-1' }),
      broadcastActivity: jest.fn(),
    };

    websocketService = {
      evictUserFromGroup: jest.fn().mockResolvedValue(undefined),
    };

    const inviteUpdateMany = jest.fn().mockResolvedValue({ count: 0 });
    prisma = {
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({ invite: { updateMany: inviteUpdateMany } }),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsMembersService,
        { provide: GroupsRepository, useValue: groupsRepository },
        { provide: ActivityService, useValue: activityService },
        { provide: WebsocketService, useValue: websocketService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<GroupsMembersService>(GroupsMembersService);
  });

  describe('joinGroup and addMemberToGroupInTx', () => {
    it('joins group, ignores completed groups toward MAX_GROUPS_PER_USER, and broadcasts activity post-commit', async () => {
      groupsRepository.findGroupByInviteCode.mockResolvedValue({
        id: 'group-1',
      });
      groupsRepository.findGroupForMembershipJoin.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        isOrganizerParticipating: true,
        payoutSequence: 'FREECHOOSING',
        maxMembers: 5,
        startDate: null,
        memberships: [{ userId: 'org-1', position: 1 }],
      });
      groupsRepository.findUserMembershipsForGroupLimit.mockResolvedValue([
        {
          group: {
            startDate: new Date(),
            cycleDuration: 1,
            maxMembers: 1,
            organizerId: 'org-x',
            organizerFeeAmount: 0,
            memberships: [{ userId: 'user-2' }],
            payments: [
              { status: 'VERIFIED', userId: 'user-2', organizerFeeAmount: 0 },
            ],
            rounds: [{ status: 'RECEIVED' }],
          },
        },
        {
          group: {
            startDate: null,
            cycleDuration: 1,
            maxMembers: 3,
            organizerId: 'org-y',
            organizerFeeAmount: 0,
            memberships: [{ userId: 'user-2' }],
            payments: [],
            rounds: [],
          },
        },
        {
          group: {
            startDate: null,
            cycleDuration: 1,
            maxMembers: 3,
            organizerId: 'org-z',
            organizerFeeAmount: 0,
            memberships: [{ userId: 'user-2' }],
            payments: [],
            rounds: [],
          },
        },
      ]);

      const inviteUpdateMany = jest.fn().mockResolvedValue({ count: 1 });
      prisma.$transaction.mockImplementationOnce(
        async (cb: (tx: unknown) => Promise<unknown>) =>
          cb({ invite: { updateMany: inviteUpdateMany } }),
      );

      const result = await service.joinGroup(
        { inviteCode: 'ABC123DEF456', position: 3 },
        'user-2',
      );

      expect(groupsRepository.lockUserForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'user-2',
      );
      expect(groupsRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
      );
      expect(
        groupsRepository.lockUserForUpdate.mock.invocationCallOrder[0],
      ).toBeLessThan(
        groupsRepository.lockGroupForUpdate.mock.invocationCallOrder[0],
      );
      expect(groupsRepository.createMembership).toHaveBeenCalledWith(
        expect.anything(),
        { groupId: 'group-1', userId: 'user-2' },
        3,
      );
      expect(inviteUpdateMany).toHaveBeenCalledWith({
        where: {
          groupId: 'group-1',
          inviteeId: 'user-2',
          status: 'PENDING',
        },
        data: { status: 'ACCEPTED' },
      });
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        message: 'Group joined successfully',
        groupId: 'group-1',
      });
    });

    it('rejects joining when user already belongs to 3 active or unstarted groups', async () => {
      groupsRepository.findGroupByInviteCode.mockResolvedValue({
        id: 'group-4',
      });
      groupsRepository.findGroupForMembershipJoin.mockResolvedValue({
        id: 'group-4',
        organizerId: 'org-4',
        isOrganizerParticipating: true,
        payoutSequence: 'MANUAL',
        maxMembers: 5,
        startDate: null,
        memberships: [],
      });
      groupsRepository.findUserMembershipsForGroupLimit.mockResolvedValue([
        { group: { startDate: null } },
        { group: { startDate: null } },
        { group: { startDate: null } },
      ]);

      await expect(
        service.joinGroup({ inviteCode: 'ABC123DEF456' }, 'user-2'),
      ).rejects.toThrow(ConflictException);
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('rejects non-participating organizer and invalid invite code', async () => {
      groupsRepository.findGroupByInviteCode.mockResolvedValue(null);
      await expect(
        service.joinGroup({ inviteCode: 'INVALID12345' }, 'user-2'),
      ).rejects.toThrow(NotFoundException);

      groupsRepository.findGroupByInviteCode.mockResolvedValue({
        id: 'group-1',
      });
      groupsRepository.findGroupForMembershipJoin.mockResolvedValue({
        id: 'group-1',
        organizerId: 'org-1',
        isOrganizerParticipating: false,
        payoutSequence: 'MANUAL',
        maxMembers: 5,
        startDate: null,
        memberships: [],
      });

      await expect(
        service.joinGroup({ inviteCode: 'ABC123DEF456' }, 'org-1'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('removeMember', () => {
    it('deletes membership, cancels ACCEPTED invite, broadcasts activity, and evicts socket post-commit', async () => {
      const membershipDelete = jest.fn().mockResolvedValue({});
      const inviteUpdateMany = jest.fn().mockResolvedValue({ count: 1 });

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: null,
              memberships: [
                { userId: 'organizer-1', user: { name: 'Organizer' } },
                { userId: 'member-2', user: { name: 'Member' } },
              ],
            }),
          },
          membership: { delete: membershipDelete },
          invite: { updateMany: inviteUpdateMany },
        }),
      );

      const result = await service.removeMember(
        'group-1',
        'member-2',
        'organizer-1',
      );

      expect(groupsRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
      );
      expect(groupsRepository.lockUserForUpdate).not.toHaveBeenCalled();
      expect(membershipDelete).toHaveBeenCalledWith({
        where: { userId_groupId: { userId: 'member-2', groupId: 'group-1' } },
      });
      expect(inviteUpdateMany).toHaveBeenCalledWith({
        where: {
          groupId: 'group-1',
          inviteeId: 'member-2',
          status: { in: ['ACCEPTED', 'PENDING'] },
        },
        data: { status: 'CANCELLED' },
      });
      expect(websocketService.evictUserFromGroup).toHaveBeenCalledWith(
        'member-2',
        'group-1',
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledTimes(1);
      expect(
        websocketService.evictUserFromGroup.mock.invocationCallOrder[0],
      ).toBeLessThan(
        activityService.broadcastActivity.mock.invocationCallOrder[0],
      );
      expect(result.message).toBe('Member removed successfully');
    });

    it('rejects non-organizer and started groups inside transaction', async () => {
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
        service.removeMember('group-1', 'member-2', 'not-organizer'),
      ).rejects.toThrow(ForbiddenException);

      prisma.$transaction.mockImplementation(async (cb) =>
        cb({
          group: {
            findUnique: jest.fn().mockResolvedValue({
              id: 'group-1',
              organizerId: 'organizer-1',
              startDate: new Date(),
              memberships: [{ userId: 'member-2', user: { name: 'Member' } }],
            }),
          },
        }),
      );

      await expect(
        service.removeMember('group-1', 'member-2', 'organizer-1'),
      ).rejects.toThrow(ConflictException);
      expect(websocketService.evictUserFromGroup).not.toHaveBeenCalled();
    });
  });
});
