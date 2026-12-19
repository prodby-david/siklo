import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { InvitesService } from './invites.service';
import { InvitesRepository } from './invites.repository';
import { GroupsCoreService } from '../groups/services/groups-core.service';
import { GroupsMembersService } from '../groups/services/groups-members.service';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ActivityService } from '../activity/activity.service';
import { PrismaService } from '@/database/prisma.service';

describe('InvitesService', () => {
  let service: InvitesService;
  let invitesRepository: {
    lockGroupForUpdate: jest.Mock;
    createInvite: jest.Mock;
    findInviteById: jest.Mock;
    findUserPendingInvites: jest.Mock;
    findInviteByGroupAndInvitee: jest.Mock;
    reopenInvite: jest.Mock;
    acceptPendingInvite: jest.Mock;
    declinePendingInvite: jest.Mock;
  };
  let groupsCoreService: { getGroupForInvite: jest.Mock };
  let groupsMembersService: { addMemberToGroupInTx: jest.Mock };
  let usersService: { getUserByEmail: jest.Mock };
  let notificationsService: { createNotification: jest.Mock };
  let activityService: { broadcastActivity: jest.Mock };
  let prisma: { $transaction: jest.Mock };

  beforeEach(async () => {
    invitesRepository = {
      lockGroupForUpdate: jest.fn().mockResolvedValue([]),
      createInvite: jest.fn(),
      findInviteById: jest.fn(),
      findUserPendingInvites: jest.fn(),
      findInviteByGroupAndInvitee: jest.fn(),
      reopenInvite: jest.fn(),
      acceptPendingInvite: jest.fn(),
      declinePendingInvite: jest.fn(),
    };

    groupsCoreService = {
      getGroupForInvite: jest.fn(),
    };

    groupsMembersService = {
      addMemberToGroupInTx: jest.fn(),
    };

    usersService = {
      getUserByEmail: jest.fn(),
    };

    notificationsService = {
      createNotification: jest.fn().mockResolvedValue({}),
    };

    activityService = {
      broadcastActivity: jest.fn(),
    };

    prisma = {
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({}),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvitesService,
        { provide: InvitesRepository, useValue: invitesRepository },
        { provide: GroupsCoreService, useValue: groupsCoreService },
        { provide: GroupsMembersService, useValue: groupsMembersService },
        { provide: UsersService, useValue: usersService },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: ActivityService, useValue: activityService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<InvitesService>(InvitesService);
  });

  describe('createInvite', () => {
    it('locks group, verifies organizer ownership before email lookup, creates invite, and notifies post-commit', async () => {
      usersService.getUserByEmail.mockResolvedValue({ id: 'invitee-1' });
      groupsCoreService.getGroupForInvite.mockResolvedValue({
        id: 'group-1',
        name: 'Alpha Circle',
        organizerId: 'org-1',
        startDate: null,
        maxMembers: 5,
        memberships: [{ userId: 'org-1' }],
      });
      invitesRepository.findInviteByGroupAndInvitee.mockResolvedValue(null);
      invitesRepository.createInvite.mockResolvedValue({
        id: 'invite-1',
        status: 'PENDING',
      });

      const result = await service.createInvite('org-1', {
        groupId: 'group-1',
        email: 'invitee@example.com',
      });

      expect(invitesRepository.lockGroupForUpdate).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
      );
      expect(
        groupsCoreService.getGroupForInvite.mock.invocationCallOrder[0],
      ).toBeLessThan(usersService.getUserByEmail.mock.invocationCallOrder[0]);
      expect(result).toEqual({ id: 'invite-1', status: 'PENDING' });
      expect(notificationsService.createNotification).toHaveBeenCalledWith({
        userId: 'invitee-1',
        groupId: 'group-1',
        notificationType: 'SYSTEM',
        description: 'You have been invited to join "Alpha Circle".',
      });
    });

    it('rejects non-organizer before querying invitee email to prevent email enumeration', async () => {
      groupsCoreService.getGroupForInvite.mockResolvedValue(null);

      await expect(
        service.createInvite('not-org', {
          groupId: 'group-1',
          email: 'private@example.com',
        }),
      ).rejects.toThrow(NotFoundException);
      expect(usersService.getUserByEmail).not.toHaveBeenCalled();
    });

    it('re-opens a cancelled or declined invite atomically and notifies the invitee', async () => {
      usersService.getUserByEmail.mockResolvedValue({ id: 'invitee-1' });
      groupsCoreService.getGroupForInvite.mockResolvedValue({
        id: 'group-1',
        name: 'Alpha Circle',
        organizerId: 'org-1',
        startDate: null,
        maxMembers: 5,
        memberships: [{ userId: 'org-1' }],
      });
      invitesRepository.findInviteByGroupAndInvitee.mockResolvedValue({
        id: 'invite-1',
        status: 'CANCELLED',
      });
      invitesRepository.reopenInvite.mockResolvedValue({
        id: 'invite-1',
        status: 'PENDING',
      });

      const result = await service.createInvite('org-1', {
        groupId: 'group-1',
        email: 'invitee@example.com',
      });

      expect(invitesRepository.reopenInvite).toHaveBeenCalledWith(
        'invite-1',
        'org-1',
        expect.anything(),
      );
      expect(notificationsService.createNotification).toHaveBeenCalledTimes(1);
      expect(result.status).toBe('PENDING');
    });

    it('maps Prisma P2002 duplicate invite error to ConflictException', async () => {
      usersService.getUserByEmail.mockResolvedValue({ id: 'invitee-1' });
      groupsCoreService.getGroupForInvite.mockResolvedValue({
        id: 'group-1',
        name: 'Alpha Circle',
        organizerId: 'org-1',
        startDate: null,
        maxMembers: 5,
        memberships: [{ userId: 'org-1' }],
      });
      invitesRepository.findInviteByGroupAndInvitee.mockResolvedValue(null);
      invitesRepository.createInvite.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint', {
          code: 'P2002',
          clientVersion: '7.0.0',
        }),
      );

      await expect(
        service.createInvite('org-1', {
          groupId: 'group-1',
          email: 'invitee@example.com',
        }),
      ).rejects.toThrow(ConflictException);
      expect(notificationsService.createNotification).not.toHaveBeenCalled();
    });

    it('rejects self-invites', async () => {
      groupsCoreService.getGroupForInvite.mockResolvedValue({
        id: 'group-1',
        name: 'Alpha Circle',
        organizerId: 'org-1',
        startDate: null,
        maxMembers: 5,
        memberships: [{ userId: 'org-1' }],
      });
      usersService.getUserByEmail.mockResolvedValue({ id: 'org-1' });

      await expect(
        service.createInvite('org-1', {
          groupId: 'group-1',
          email: 'org@example.com',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('acceptInvite', () => {
    it('creates membership inside transaction and broadcasts activity after commit', async () => {
      const activity = { id: 'act-1', groupId: 'group-1' };
      invitesRepository.findInviteById.mockResolvedValue({
        id: 'invite-1',
        groupId: 'group-1',
        inviteeId: 'user-2',
        status: 'PENDING',
      });
      invitesRepository.acceptPendingInvite.mockResolvedValue({ count: 1 });
      groupsMembersService.addMemberToGroupInTx.mockResolvedValue({
        groupId: 'group-1',
        position: 2,
        activity,
      });

      const result = await service.acceptInvite('user-2', 'invite-1');

      expect(groupsMembersService.addMemberToGroupInTx).toHaveBeenCalledWith(
        expect.anything(),
        'group-1',
        'user-2',
      );
      expect(invitesRepository.acceptPendingInvite).toHaveBeenCalledWith(
        'invite-1',
        'user-2',
        expect.anything(),
      );
      expect(
        groupsMembersService.addMemberToGroupInTx.mock.invocationCallOrder[0],
      ).toBeLessThan(
        invitesRepository.acceptPendingInvite.mock.invocationCallOrder[0],
      );
      expect(activityService.broadcastActivity).toHaveBeenCalledWith(activity);
      expect(result.status).toBe('ACCEPTED');
      expect(result.position).toBe(2);
    });

    it('throws ConflictException when concurrent accept wins first', async () => {
      invitesRepository.findInviteById.mockResolvedValue({
        id: 'invite-1',
        groupId: 'group-1',
        inviteeId: 'user-2',
        status: 'PENDING',
      });
      groupsMembersService.addMemberToGroupInTx.mockResolvedValue({
        groupId: 'group-1',
        position: 2,
        activity: { id: 'act-1', groupId: 'group-1' },
      });
      invitesRepository.acceptPendingInvite.mockResolvedValue({ count: 0 });

      await expect(service.acceptInvite('user-2', 'invite-1')).rejects.toThrow(
        ConflictException,
      );
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('propagates group capacity or started errors without broadcasting', async () => {
      invitesRepository.findInviteById.mockResolvedValue({
        id: 'invite-1',
        groupId: 'group-1',
        inviteeId: 'user-2',
        status: 'PENDING',
      });
      groupsMembersService.addMemberToGroupInTx.mockRejectedValue(
        new ConflictException('Group is already full'),
      );

      await expect(service.acceptInvite('user-2', 'invite-1')).rejects.toThrow(
        ConflictException,
      );
      expect(invitesRepository.acceptPendingInvite).not.toHaveBeenCalled();
      expect(activityService.broadcastActivity).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when invite does not belong to user', async () => {
      invitesRepository.findInviteById.mockResolvedValue({
        id: 'invite-1',
        groupId: 'group-1',
        inviteeId: 'other-user',
        status: 'PENDING',
      });

      await expect(service.acceptInvite('user-2', 'invite-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('declineInvite', () => {
    it('atomically declines a pending invite', async () => {
      invitesRepository.declinePendingInvite.mockResolvedValue({ count: 1 });

      const result = await service.declineInvite('user-2', 'invite-1');

      expect(result).toEqual({ id: 'invite-1', status: 'DECLINED' });
    });

    it('throws ConflictException when invite is no longer pending', async () => {
      invitesRepository.declinePendingInvite.mockResolvedValue({ count: 0 });
      invitesRepository.findInviteById.mockResolvedValue({
        id: 'invite-1',
        inviteeId: 'user-2',
        status: 'ACCEPTED',
      });

      await expect(service.declineInvite('user-2', 'invite-1')).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
