import { Injectable } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { PrismaService } from '@/database/prisma.service';
import type { JoinGroupDTO } from '@siklo/shared-schemas';

@Injectable()
export class GroupsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async lockGroupForUpdate(tx: Prisma.TransactionClient, groupId: string) {
    return tx.$queryRaw`SELECT id FROM "Group" WHERE id = ${groupId} FOR UPDATE`;
  }

  async lockUserForUpdate(tx: Prisma.TransactionClient, userId: string) {
    return tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
  }

  async findGroupByName(tx: Prisma.TransactionClient, name: string) {
    return tx.group.findFirst({
      where: { name },
      select: { id: true },
    });
  }

  async getUserGroup(userId: string) {
    return this.prisma.group.findMany({
      where: {
        OR: [
          { organizerId: userId },
          {
            memberships: {
              some: { userId },
            },
          },
        ],
      },
      include: {
        _count: {
          select: { memberships: true },
        },
        memberships: {
          select: {
            id: true,
            userId: true,
            position: true,
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
        activities: {
          where: {
            activity: {
              in: [
                'PAYMENT_VERIFIED',
                'PAYOUT_DISBURSED',
                'PAYOUT_RECEIVED',
                'CYCLE_STARTED',
                'CYCLE_CLOSED',
                'ANNOUNCEMENT',
              ],
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        payments: {
          select: {
            id: true,
            roundId: true,
            userId: true,
            status: true,
            baseAmount: true,
            totalAmount: true,
            organizerFeeAmount: true,
          },
        },
        rounds: {
          select: {
            id: true,
            cycleNumber: true,
            roundNumber: true,
            recipientId: true,
            targetDate: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getGroupById(groupId: string, userId: string) {
    return this.prisma.group.findFirst({
      where: {
        id: groupId,
        OR: [
          { organizerId: userId },
          {
            memberships: {
              some: { userId },
            },
          },
        ],
      },
      include: {
        _count: {
          select: { memberships: true },
        },
        organizer: {
          select: {
            id: true,
            name: true,
            contactNumber: true,
          },
        },
        memberships: {
          orderBy: { position: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
                paymentAccounts: true,
              },
            },
          },
        },
        rounds: {
          orderBy: [{ cycleNumber: 'asc' }, { roundNumber: 'asc' }],
        },
        payments: true,
      },
    });
  }

  async findGroupAccessSummary(groupId: string, userId: string) {
    return this.prisma.group.findFirst({
      where: {
        id: groupId,
        OR: [
          { organizerId: userId },
          {
            memberships: {
              some: { userId },
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        organizerId: true,
        organizerFeeAmount: true,
        startDate: true,
        contributionAmount: true,
        maxMembers: true,
        cycleDuration: true,
        allowedPaymentMethods: true,
        memberships: {
          orderBy: { position: 'asc' },
          select: {
            userId: true,
            position: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        rounds: {
          select: {
            id: true,
            status: true,
          },
        },
        payments: {
          where: { status: 'VERIFIED' },
          select: {
            status: true,
            userId: true,
            organizerFeeAmount: true,
          },
        },
      },
    });
  }

  async findGroupByInviteCode(
    tx: Prisma.TransactionClient,
    inviteCode: string,
  ) {
    return tx.group.findUnique({
      where: { inviteCode },
      select: { id: true },
    });
  }

  async findGroupForMembershipJoin(
    tx: Prisma.TransactionClient,
    groupId: string,
  ) {
    return tx.group.findUnique({
      where: { id: groupId },
      select: {
        id: true,
        organizerId: true,
        isOrganizerParticipating: true,
        payoutSequence: true,
        maxMembers: true,
        startDate: true,
        memberships: {
          select: {
            userId: true,
            position: true,
          },
        },
      },
    });
  }

  async createMembership(
    tx: Prisma.TransactionClient,
    dto: JoinGroupDTO,
    position: number,
  ) {
    return tx.membership.create({
      data: {
        userId: dto.userId,
        groupId: dto.groupId,
        position,
      },
    });
  }

  async findUserMembershipsForGroupLimit(
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    return tx.membership.findMany({
      where: { userId },
      select: {
        group: {
          select: {
            startDate: true,
            cycleDuration: true,
            maxMembers: true,
            organizerId: true,
            organizerFeeAmount: true,
            memberships: {
              select: { userId: true },
            },
            payments: {
              where: { status: 'VERIFIED' },
              select: {
                status: true,
                userId: true,
                organizerFeeAmount: true,
              },
            },
            rounds: {
              select: { status: true },
            },
          },
        },
      },
    });
  }

  async updateGroup(
    groupId: string,
    data: Prisma.GroupUpdateInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.group.update({
      where: { id: groupId },
      data,
    });
  }

  async findGroupForInvite(
    groupId: string,
    organizerId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.group.findFirst({
      where: {
        id: groupId,
        organizerId,
      },
      select: {
        id: true,
        name: true,
        organizerId: true,
        startDate: true,
        maxMembers: true,
        memberships: {
          select: { userId: true },
        },
      },
    });
  }

  async findOwnedGroupsForPlanLimit(
    tx: Prisma.TransactionClient,
    userId: string,
  ) {
    return tx.group.findMany({
      where: {
        organizerId: userId,
      },
      select: {
        startDate: true,
        cycleDuration: true,
        maxMembers: true,
        organizerId: true,
        organizerFeeAmount: true,
        memberships: {
          select: {
            userId: true,
          },
        },
        payments: {
          where: { status: 'VERIFIED' },
          select: {
            status: true,
            userId: true,
            organizerFeeAmount: true,
          },
        },
        rounds: {
          select: {
            status: true,
          },
        },
      },
    });
  }
}
