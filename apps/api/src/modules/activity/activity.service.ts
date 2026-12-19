import { Injectable, ForbiddenException } from '@nestjs/common';
import {
  ActivityRepository,
  type CreateActivityInput,
} from './activity.repository';
import { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { WebsocketService } from '../websocket/websocket.service';

type CreatedActivity = Awaited<
  ReturnType<ActivityRepository['createActivity']>
>;

@Injectable()
export class ActivityService {
  constructor(
    private readonly activityRepo: ActivityRepository,
    private readonly prisma: PrismaService,
    private readonly websocket: WebsocketService,
  ) {}

  async createActivity(
    data: CreateActivityInput,
    tx?: Prisma.TransactionClient,
  ) {
    const newActivity = await this.activityRepo.createActivity(data, tx);

    if (!tx) {
      this.broadcastActivity(newActivity);
    }

    return newActivity;
  }

  broadcastActivity(activity: Pick<CreatedActivity, 'groupId'>) {
    this.websocket.broadcastActivity(activity.groupId, activity);
  }

  async getGroupActivities(groupId: string, userId: string) {
    const group = await this.prisma.group.findFirst({
      where: {
        id: groupId,
        OR: [{ organizerId: userId }, { memberships: { some: { userId } } }],
      },
      select: { id: true },
    });

    if (!group) {
      throw new ForbiddenException(
        'You do not have access to this group activity log',
      );
    }

    return this.activityRepo.getGroupActivities(groupId);
  }
}
