import { Injectable } from '@nestjs/common';
import { ActivityType, Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';

export interface CreateActivityInput {
  userId: string;
  groupId: string;
  activityType: ActivityType;
  description: string;
}

@Injectable()
export class ActivityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createActivity(
    dto: CreateActivityInput,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx ?? this.prisma;
    return client.activity.create({
      data: {
        userId: dto.userId,
        groupId: dto.groupId,
        activity: dto.activityType,
        description: dto.description,
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async getGroupActivities(groupId: string) {
    return this.prisma.activity.findMany({
      where: { groupId },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
