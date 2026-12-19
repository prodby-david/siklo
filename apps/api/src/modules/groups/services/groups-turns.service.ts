import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { GroupsRepository } from '../groups.repository';
import { ActivityService } from '../../activity/activity.service';
import { GroupsCoreService } from './groups-core.service';
import { computeGroupCompletion } from '@siklo/shared-schemas';

@Injectable()
export class GroupsTurnsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groupsRepository: GroupsRepository,
    private readonly activityService: ActivityService,
    private readonly groupsCoreService: GroupsCoreService,
  ) {}

  async selectSlot(groupId: string, position: number, userId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockGroupForUpdate(tx, groupId);

      const group = await tx.group.findUnique({
        where: { id: groupId },
        include: {
          memberships: {
            select: {
              id: true,
              userId: true,
              position: true,
            },
          },
        },
      });

      const hasAccess =
        group &&
        (group.organizerId === userId ||
          group.memberships.some((m) => m.userId === userId));

      if (!hasAccess) {
        throw new NotFoundException('Group not found');
      }

      const membership = group.memberships.find((m) => m.userId === userId);
      if (!membership) {
        throw new ForbiddenException(
          'Only participating group members can select a slot',
        );
      }

      if (group.startDate) {
        throw new ConflictException(
          'Cannot select slot after group cycle has started',
        );
      }

      if (group.payoutSequence !== 'FREECHOOSING') {
        throw new ConflictException(
          'Slot selection is only available for Free Choice groups',
        );
      }

      if (position < 1 || position > group.maxMembers) {
        throw new ConflictException(
          `Invalid position. Must be between 1 and ${group.maxMembers}`,
        );
      }

      if (membership.position === position) {
        return {
          position,
          activity: null,
        };
      }

      const occupied = group.memberships.find((m) => m.position === position);
      if (occupied && occupied.userId !== userId) {
        throw new ConflictException(
          'This slot has already been claimed by another member',
        );
      }

      try {
        await tx.membership.update({
          where: {
            userId_groupId: {
              userId,
              groupId,
            },
          },
          data: { position },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new ConflictException(
            'This slot has already been claimed by another member',
          );
        }
        throw error;
      }

      const activity = await this.activityService.createActivity(
        {
          userId,
          groupId,
          activityType: 'ROTATED',
          description: `Selected Slot #${position}`,
        },
        tx,
      );

      return {
        position,
        activity,
      };
    });

    if (result.activity) {
      this.activityService.broadcastActivity(result.activity);
    }

    return {
      message: 'Slot selected successfully',
      position: result.position,
    };
  }

  async sendAnnouncement(
    groupId: string,
    message: string,
    organizerUserId: string,
  ) {
    const group = await this.groupsCoreService.getGroupAccessSummary(
      groupId,
      organizerUserId,
    );
    if (group.organizerId !== organizerUserId) {
      throw new ForbiddenException('Only the organizer can post announcements');
    }
    if (computeGroupCompletion(group).isComplete) {
      throw new ConflictException(
        'Announcements are closed because this group cycle has already completed',
      );
    }

    const activity = await this.activityService.createActivity({
      userId: organizerUserId,
      groupId,
      activityType: 'ANNOUNCEMENT',
      description: message,
    });

    return {
      message: 'Announcement posted successfully',
      activity,
    };
  }
}
