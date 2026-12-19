import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InviteStatus, Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { CreateInviteDTO } from '@siklo/shared-schemas';
import { InvitesRepository } from './invites.repository';
import { GroupsCoreService } from '../groups/services/groups-core.service';
import { GroupsMembersService } from '../groups/services/groups-members.service';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class InvitesService {
  constructor(
    private readonly invitesRepository: InvitesRepository,
    private readonly groupsCoreService: GroupsCoreService,
    private readonly groupsMembersService: GroupsMembersService,
    private readonly userService: UsersService,
    private readonly notificationsService: NotificationsService,
    private readonly activityService: ActivityService,
    private readonly prisma: PrismaService,
  ) {}

  async createInvite(organizerId: string, dto: CreateInviteDTO) {
    const { group, invitee, invite } = await this.prisma.$transaction(
      async (tx) => {
        await this.invitesRepository.lockGroupForUpdate(tx, dto.groupId);

        const group = await this.groupsCoreService.getGroupForInvite(
          dto.groupId,
          organizerId,
          tx,
        );

        if (!group) {
          throw new NotFoundException('Group not found');
        }

        if (group.startDate) {
          throw new ConflictException(
            "You can't invite members to a group that has already started.",
          );
        }

        if (group.memberships.length >= group.maxMembers) {
          throw new ConflictException(
            'Group has reached maximum member capacity',
          );
        }

        const invitee = await this.userService.getUserByEmail(dto.email);

        if (organizerId === invitee.id) {
          throw new BadRequestException(
            "You can't send an invite request to yourself.",
          );
        }

        const isAlreadyMember = group.memberships.some(
          (member) => member.userId === invitee.id,
        );

        if (isAlreadyMember) {
          throw new ConflictException(
            'This user is already a member of this group.',
          );
        }

        const existingInvite =
          await this.invitesRepository.findInviteByGroupAndInvitee(
            dto.groupId,
            invitee.id,
            tx,
          );

        if (existingInvite?.status === InviteStatus.PENDING) {
          throw new ConflictException(
            'An invitation has already been sent to this user.',
          );
        }

        if (existingInvite?.status === InviteStatus.ACCEPTED) {
          throw new ConflictException(
            'This invitation has already been accepted.',
          );
        }

        let inviteRecord;
        try {
          if (existingInvite) {
            inviteRecord = await this.invitesRepository.reopenInvite(
              existingInvite.id,
              organizerId,
              tx,
            );
            if (!inviteRecord) {
              throw new ConflictException(
                'Invitation status has changed. Please refresh and try again.',
              );
            }
          } else {
            inviteRecord = await this.invitesRepository.createInvite(
              organizerId,
              {
                groupId: dto.groupId,
                inviteeId: invitee.id,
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
              'An invitation has already been sent to this user.',
            );
          }
          throw error;
        }

        return { group, invitee, invite: inviteRecord };
      },
    );

    await this.notificationsService.createNotification({
      userId: invitee.id,
      groupId: dto.groupId,
      notificationType: 'SYSTEM',
      description: `You have been invited to join "${group.name}".`,
    });

    return invite;
  }

  async acceptInvite(userId: string, inviteId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const invite = await this.invitesRepository.findInviteById(inviteId, tx);

      if (!invite || invite.inviteeId !== userId) {
        throw new NotFoundException('Invitation not found');
      }

      if (invite.status !== InviteStatus.PENDING) {
        throw new ConflictException('Invitation is no longer pending');
      }

      const membership = await this.groupsMembersService.addMemberToGroupInTx(
        tx,
        invite.groupId,
        userId,
      );

      const updated = await this.invitesRepository.acceptPendingInvite(
        inviteId,
        userId,
        tx,
      );

      if (updated.count !== 1) {
        throw new ConflictException('Invitation is no longer pending');
      }

      return {
        invite: {
          ...invite,
          status: InviteStatus.ACCEPTED,
        },
        membership,
      };
    });

    this.activityService.broadcastActivity(result.membership.activity);

    return {
      ...result.invite,
      position: result.membership.position,
    };
  }

  async declineInvite(userId: string, inviteId: string) {
    const updated = await this.invitesRepository.declinePendingInvite(
      inviteId,
      userId,
    );

    if (updated.count !== 1) {
      const invite = await this.invitesRepository.findInviteById(inviteId);
      if (!invite || invite.inviteeId !== userId) {
        throw new NotFoundException('Invitation not found');
      }
      throw new ConflictException('Invitation is no longer pending');
    }

    return {
      id: inviteId,
      status: InviteStatus.DECLINED,
    };
  }

  async findUserPendingInvites(userId: string) {
    return this.invitesRepository.findUserPendingInvites(
      userId,
      InviteStatus.PENDING,
    );
  }
}
