import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { InviteStatus, Prisma } from '@/generated/prisma/client';

const INVITE_INCLUDE = {
  group: {
    select: {
      id: true,
      name: true,
      contributionAmount: true,
      billingCycle: true,
    },
  },
  organizer: {
    select: {
      id: true,
      name: true,
    },
  },
  invitee: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

@Injectable()
export class InvitesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async lockGroupForUpdate(tx: Prisma.TransactionClient, groupId: string) {
    return tx.$queryRaw`SELECT id FROM "Group" WHERE id = ${groupId} FOR UPDATE`;
  }

  async createInvite(
    organizerId: string,
    data: { groupId: string; inviteeId: string },
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.invite.create({
      data: {
        organizerId,
        groupId: data.groupId,
        inviteeId: data.inviteeId,
      },
      include: INVITE_INCLUDE,
    });
  }

  async findInviteById(id: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    return db.invite.findUnique({
      where: {
        id,
      },
      include: INVITE_INCLUDE,
    });
  }

  async findUserPendingInvites(inviteeId: string, status?: InviteStatus) {
    return this.prisma.invite.findMany({
      where: {
        inviteeId,
        status,
      },
      select: {
        id: true,
        groupId: true,
        status: true,
        createdAt: true,
        group: {
          select: {
            id: true,
            name: true,
            contributionAmount: true,
            billingCycle: true,
          },
        },
        organizer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });
  }

  async findInviteByGroupAndInvitee(
    groupId: string,
    inviteeId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.invite.findUnique({
      where: {
        groupId_inviteeId: {
          groupId,
          inviteeId,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });
  }

  async reopenInvite(
    id: string,
    organizerId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    const result = await db.invite.updateMany({
      where: {
        id,
        status: { in: [InviteStatus.DECLINED, InviteStatus.CANCELLED] },
      },
      data: {
        status: InviteStatus.PENDING,
        organizerId,
      },
    });

    if (result.count !== 1) return null;
    return this.findInviteById(id, db);
  }

  async acceptPendingInvite(
    inviteId: string,
    inviteeId: string,
    tx: Prisma.TransactionClient,
  ) {
    return tx.invite.updateMany({
      where: {
        id: inviteId,
        inviteeId,
        status: InviteStatus.PENDING,
      },
      data: {
        status: InviteStatus.ACCEPTED,
      },
    });
  }

  async declinePendingInvite(inviteId: string, inviteeId: string) {
    return this.prisma.invite.updateMany({
      where: {
        id: inviteId,
        inviteeId,
        status: InviteStatus.PENDING,
      },
      data: {
        status: InviteStatus.DECLINED,
      },
    });
  }
}
