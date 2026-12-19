import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InviteStatus, Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { GroupsRepository } from '../groups.repository';
import {
  GROUP_RULE_LIMITS,
  JoinGroupBodyDTO,
  computeGroupCompletion,
} from '@siklo/shared-schemas';
import { ActivityService } from '../../activity/activity.service';
import { WebsocketService } from '../../websocket/websocket.service';

@Injectable()
export class GroupsMembersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groupsRepository: GroupsRepository,
    private readonly activityService: ActivityService,
    private readonly websocketService: WebsocketService,
  ) {}

  async addMemberToGroupInTx(
    tx: Prisma.TransactionClient,
    groupId: string,
    userId: string,
    requestedPosition?: number,
  ) {
    await this.groupsRepository.lockUserForUpdate(tx, userId);
    await this.groupsRepository.lockGroupForUpdate(tx, groupId);

    const group = await this.groupsRepository.findGroupForMembershipJoin(
      tx,
      groupId,
    );

    if (!group) {
      throw new NotFoundException('Group not found');
    }

    if (group.startDate) {
      throw new ConflictException(
        'Group invite is closed because the cycle has already started or completed.',
      );
    }

    if (userId === group.organizerId && !group.isOrganizerParticipating) {
      throw new ForbiddenException(
        'Organizer is excluded from cycle participation in this group',
      );
    }

    const existingMemberships = group.memberships;

    if (existingMemberships.some((m) => m.userId === userId)) {
      throw new ConflictException('You are already a member of this group');
    }

    if (existingMemberships.length >= group.maxMembers) {
      throw new ConflictException('Group is already full');
    }

    const userMemberships =
      await this.groupsRepository.findUserMembershipsForGroupLimit(tx, userId);
    const activeGroupCount = userMemberships.filter(
      (membership) => !computeGroupCompletion(membership.group).isComplete,
    ).length;

    if (activeGroupCount >= GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser) {
      throw new ConflictException(
        `You can only be part of up to ${GROUP_RULE_LIMITS.maxActiveJoinedGroupsPerUser} active groups`,
      );
    }

    const takenPositions = new Set(existingMemberships.map((m) => m.position));

    let position: number;
    if (group.payoutSequence === 'FREECHOOSING' && requestedPosition) {
      if (requestedPosition < 1 || requestedPosition > group.maxMembers) {
        throw new ConflictException(
          `Invalid position. Must be between 1 and ${group.maxMembers}`,
        );
      }
      if (takenPositions.has(requestedPosition)) {
        throw new ConflictException(
          'This slot has already been chosen by another member',
        );
      }
      position = requestedPosition;
    } else {
      let firstFree = 1;
      while (firstFree <= group.maxMembers && takenPositions.has(firstFree)) {
        firstFree++;
      }
      if (firstFree > group.maxMembers) {
        throw new ConflictException('Group is already full');
      }
      position = firstFree;
    }

    await this.groupsRepository.createMembership(
      tx,
      {
        groupId: group.id,
        userId,
      },
      position,
    );

    const activity = await this.activityService.createActivity(
      {
        userId,
        groupId: group.id,
        activityType: 'ROTATED',
        description: `Joined the group at Slot #${position}`,
      },
      tx,
    );

    return {
      groupId: group.id,
      position,
      activity,
    };
  }

  async joinGroup(dto: JoinGroupBodyDTO, userId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      const group = await this.groupsRepository.findGroupByInviteCode(
        tx,
        dto.inviteCode,
      );
      if (!group) {
        throw new NotFoundException(
          "Group doesn't exist. Please check the invite code and try again.",
        );
      }

      const joined = await this.addMemberToGroupInTx(
        tx,
        group.id,
        userId,
        dto.position,
      );

      await tx.invite.updateMany({
        where: {
          groupId: group.id,
          inviteeId: userId,
          status: InviteStatus.PENDING,
        },
        data: {
          status: InviteStatus.ACCEPTED,
        },
      });

      return joined;
    });

    this.activityService.broadcastActivity(result.activity);

    return {
      message: 'Group joined successfully',
      groupId: result.groupId,
    };
  }

  async removeMember(
    groupId: string,
    memberUserId: string,
    organizerUserId: string,
  ) {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockGroupForUpdate(tx, groupId);

      const group = await tx.group.findUnique({
        where: { id: groupId },
        select: {
          id: true,
          organizerId: true,
          startDate: true,
          memberships: {
            select: {
              userId: true,
              user: {
                select: { name: true },
              },
            },
          },
        },
      });

      if (!group) {
        throw new NotFoundException('Group not found');
      }

      if (group.organizerId !== organizerUserId) {
        throw new ForbiddenException('Only the organizer can remove members');
      }

      if (memberUserId === organizerUserId) {
        throw new ForbiddenException(
          'Organizer cannot be removed from the group',
        );
      }

      if (group.startDate) {
        throw new ConflictException(
          'Cannot remove members after group cycle has started',
        );
      }

      const targetMember = group.memberships.find(
        (m) => m.userId === memberUserId,
      );
      if (!targetMember) {
        throw new NotFoundException('Member not found in this group');
      }

      await tx.membership.delete({
        where: {
          userId_groupId: {
            userId: memberUserId,
            groupId,
          },
        },
      });

      await tx.invite.updateMany({
        where: {
          groupId,
          inviteeId: memberUserId,
          status: { in: [InviteStatus.ACCEPTED, InviteStatus.PENDING] },
        },
        data: {
          status: InviteStatus.CANCELLED,
        },
      });

      const activity = await this.activityService.createActivity(
        {
          userId: organizerUserId,
          groupId,
          activityType: 'ROTATED',
          description: `${targetMember.user.name} was removed from the group by the organizer.`,
        },
        tx,
      );

      return { activity };
    });

    await this.websocketService.evictUserFromGroup(memberUserId, groupId);
    this.activityService.broadcastActivity(result.activity);

    return {
      message: 'Member removed successfully',
      memberUserId,
    };
  }
}
