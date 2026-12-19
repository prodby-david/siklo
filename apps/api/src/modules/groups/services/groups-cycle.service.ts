import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { calculateRoundTargetDate } from '@siklo/shared-schemas';
import { PrismaService } from '@/database/prisma.service';
import { GroupsRepository } from '../groups.repository';
import { ActivityService } from '../../activity/activity.service';
import { NotificationsService } from '../../notifications/notifications.service';
import { shuffle } from '../utils/shuffleMembers';

@Injectable()
export class GroupsCycleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groupsRepository: GroupsRepository,
    private readonly activityService: ActivityService,
    private readonly notificationService: NotificationsService,
  ) {}

  async startGroupCycle(groupId: string, userId: string) {
    const result = await this.prisma.$transaction(async (tx) => {
      await this.groupsRepository.lockGroupForUpdate(tx, groupId);

      const group = await tx.group.findUnique({
        where: { id: groupId },
        include: {
          memberships: {
            orderBy: { position: 'asc' },
          },
        },
      });

      if (!group) {
        throw new NotFoundException('Group not found');
      }

      if (group.organizerId !== userId) {
        throw new ForbiddenException('Only the organizer can start the cycle');
      }

      if (group.startDate) {
        throw new ConflictException('Group cycle has already started');
      }

      const memberships = group.memberships;

      if (memberships.length < 3) {
        throw new ConflictException(
          'At least 3 members are required to start a cycle',
        );
      }

      const targetPositions =
        group.payoutSequence === 'RANDOM'
          ? shuffle(Array.from({ length: memberships.length }, (_, i) => i + 1))
          : memberships.map((_, i) => i + 1);

      const needsRepositioning = memberships.some(
        (member, index) => member.position !== targetPositions[index],
      );

      if (needsRepositioning) {
        const tempBase =
          Math.max(0, ...memberships.map((m) => m.position)) +
          memberships.length +
          1;

        await Promise.all(
          memberships.map((member, index) =>
            tx.membership.update({
              where: { id: member.id },
              data: { position: tempBase + index },
            }),
          ),
        );

        await Promise.all(
          memberships.map((member, index) =>
            tx.membership.update({
              where: { id: member.id },
              data: { position: targetPositions[index] },
            }),
          ),
        );
      }

      const finalMemberships = memberships
        .map((member, index) => ({
          ...member,
          position: targetPositions[index],
        }))
        .sort((a, b) => a.position - b.position);

      const startDate = new Date();
      const roundsData: Array<{
        groupId: string;
        cycleNumber: number;
        roundNumber: number;
        recipientId: string;
        targetDate: Date;
      }> = [];

      for (let c = 1; c <= group.cycleDuration; c++) {
        for (const member of finalMemberships) {
          const step = (c - 1) * finalMemberships.length + member.position;
          roundsData.push({
            groupId,
            cycleNumber: c,
            roundNumber: member.position,
            recipientId: member.userId,
            targetDate: calculateRoundTargetDate(
              startDate,
              step,
              group.billingCycle,
            ),
          });
        }
      }

      await tx.round.createMany({
        data: roundsData,
      });

      const updatedGroup = await tx.group.update({
        where: { id: groupId },
        data: { startDate, inviteCode: null },
      });

      await tx.invite.updateMany({
        where: {
          groupId,
          status: 'PENDING',
        },
        data: {
          status: 'CANCELLED',
        },
      });

      const isSparseFreeChoosing =
        needsRepositioning && group.payoutSequence === 'FREECHOOSING';

      const activity = await this.activityService.createActivity(
        {
          userId,
          groupId,
          activityType: 'CYCLE_STARTED',
          description: isSparseFreeChoosing
            ? 'Cycle started by the organizer (open Free Choice slots were compacted sequentially)'
            : 'Cycle started by the organizer',
        },
        tx,
      );

      return {
        updatedGroup,
        memberships: finalMemberships,
        groupName: group.name,
        activity,
      };
    });

    this.activityService.broadcastActivity(result.activity);

    await this.notificationService.createNotificationsMany(
      result.memberships.map((member) => ({
        userId: member.userId,
        groupId,
        notificationType: 'ANNOUNCEMENT',
        description: `Your group "${result.groupName}" has officially started!`,
      })),
    );

    return result.updatedGroup;
  }
}
