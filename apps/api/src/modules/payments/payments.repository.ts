import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import {
  PaymentStatus,
  PaymentMethodType,
  PaymentVerificationSource,
  RoundStatus,
  Prisma,
} from '@/generated/prisma/client';

export interface CreatePaymentRecordData {
  groupId: string;
  roundId: string;
  userId: string;
  paymentMethod: PaymentMethodType;
  baseAmount: number;
  penaltyAmount: number;
  organizerFeeAmount?: number;
  totalAmount: number;
  referenceNumber?: string;
  proofUrl?: string;
  status: PaymentStatus;
  verificationSource?: PaymentVerificationSource | null;
  verifiedAt?: Date | null;
  rejectionReason?: string;
  rejectionProofUrl?: string;
}

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async lockGroupForUpdate(tx: Prisma.TransactionClient, groupId: string) {
    return tx.$queryRaw`SELECT id FROM "Group" WHERE id = ${groupId} FOR UPDATE`;
  }

  async createPayment(
    data: CreatePaymentRecordData,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.payment.create({
      data,
    });
  }

  async findPaymentById(id: string) {
    return this.prisma.payment.findUnique({
      where: { id },
      include: {
        group: { select: { id: true, organizerId: true } },
        user: { select: { id: true, name: true } },
        round: { select: { id: true, cycleNumber: true, roundNumber: true } },
      },
    });
  }

  async updatePaymentStatusVerified(
    id: string,
    expectedUpdatedAt: Date,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    const result = await db.payment.updateMany({
      where: {
        id,
        status: PaymentStatus.PENDING,
        updatedAt: expectedUpdatedAt,
      },
      data: {
        status: PaymentStatus.VERIFIED,
        verificationSource: PaymentVerificationSource.ORGANIZER_APPROVED,
        verifiedAt: new Date(),
      },
    });
    if (result.count !== 1) return null;
    return db.payment.findUnique({ where: { id } });
  }

  async updatePaymentStatusRejected(
    id: string,
    expectedUpdatedAt: Date,
    rejectionReason: string,
    rejectionProofUrl?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    const result = await db.payment.updateMany({
      where: {
        id,
        status: PaymentStatus.PENDING,
        updatedAt: expectedUpdatedAt,
      },
      data: {
        status: PaymentStatus.REJECTED,
        rejectionReason,
        rejectionProofUrl,
      },
    });
    if (result.count !== 1) return null;
    return db.payment.findUnique({ where: { id } });
  }

  async findPendingPaymentsByGroupId(groupId: string) {
    return this.prisma.payment.findMany({
      where: {
        groupId,
        status: PaymentStatus.PENDING,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        round: { select: { id: true, cycleNumber: true, roundNumber: true } },
        group: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async findPendingPaymentsByOrganizerId(organizerUserId: string) {
    return this.prisma.payment.findMany({
      where: {
        group: { organizerId: organizerUserId },
        status: PaymentStatus.PENDING,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        round: { select: { id: true, cycleNumber: true, roundNumber: true } },
        group: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async findMembership(
    userId: string,
    groupId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.membership.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
      include: { user: { select: { id: true, name: true } } },
    });
  }

  async findGroupByGroupId(groupId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    return db.group.findUnique({
      where: { id: groupId },
      include: {
        memberships: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
  }

  async findRoundByRoundId(roundId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;
    return db.round.findUnique({
      where: { id: roundId },
    });
  }

  async findCurrentRoundByGroupId(
    groupId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.round.findFirst({
      where: {
        groupId,
        status: RoundStatus.PENDING,
      },
      orderBy: [{ cycleNumber: 'asc' }, { roundNumber: 'asc' }],
    });
  }

  async findRoundsWithVerifiedPaymentCounts(
    groupId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.round.findMany({
      where: { groupId },
      orderBy: [{ cycleNumber: 'asc' }, { roundNumber: 'asc' }],
      include: {
        _count: {
          select: {
            payments: {
              where: { status: PaymentStatus.VERIFIED },
            },
          },
        },
      },
    });
  }

  async findUserActiveGroupsWithMemberships(userId: string) {
    return this.prisma.group.findMany({
      where: {
        startDate: { not: null },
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
        startDate: true,
        contributionAmount: true,
        maxMembers: true,
        cycleDuration: true,
        organizerId: true,
        organizerFeeAmount: true,
        gracePeriodDays: true,
        latePenaltyAmount: true,
        memberships: {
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
            cycleNumber: true,
            roundNumber: true,
            recipientId: true,
            targetDate: true,
            status: true,
          },
        },
        payments: {
          select: {
            id: true,
            roundId: true,
            userId: true,
            status: true,
            organizerFeeAmount: true,
          },
        },
      },
    });
  }

  async findPaymentByGroupRoundAndUser(
    groupId: string,
    roundId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.payment.findFirst({
      where: {
        groupId,
        roundId,
        userId,
      },
    });
  }

  async findPriorVerifiedOrganizerFeePayment(
    groupId: string,
    userId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.payment.findFirst({
      where: {
        groupId,
        userId,
        status: PaymentStatus.VERIFIED,
        organizerFeeAmount: { gt: 0 },
      },
    });
  }

  async hasPaymentWithProofKey(
    proofKey: string,
    excludePaymentId?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<boolean> {
    const db = tx ?? this.prisma;
    const match = await db.payment.findFirst({
      where: {
        ...(excludePaymentId ? { id: { not: excludePaymentId } } : {}),
        OR: [{ proofUrl: proofKey }, { rejectionProofUrl: proofKey }],
      },
      select: { id: true },
    });
    return match !== null;
  }

  async resubmitPaymentRecord(
    id: string,
    allowedCurrentStatuses: PaymentStatus[],
    data: {
      status?: PaymentStatus;
      verificationSource?: PaymentVerificationSource | null;
      verifiedAt?: Date | null;
      rejectionReason?: string | null;
      rejectionProofUrl?: string | null;
      referenceNumber?: string | null;
      proofUrl?: string | null;
      baseAmount?: number;
      penaltyAmount?: number;
      organizerFeeAmount?: number;
      totalAmount?: number;
      paymentMethod?: PaymentMethodType;
    },
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    const result = await db.payment.updateMany({
      where: {
        id,
        status: { in: allowedCurrentStatuses },
      },
      data,
    });

    if (result.count !== 1) return null;
    return db.payment.findUnique({ where: { id } });
  }

  async findVerifiedPaymentsByRoundId(
    roundId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.payment.findMany({
      where: {
        roundId,
        status: PaymentStatus.VERIFIED,
      },
      select: {
        userId: true,
      },
    });
  }

  async findGroupCompletionState(
    groupId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    return db.group.findUnique({
      where: { id: groupId },
      select: {
        startDate: true,
        organizerId: true,
        organizerFeeAmount: true,
        maxMembers: true,
        cycleDuration: true,
        memberships: {
          select: { userId: true },
        },
        payments: {
          where: { status: PaymentStatus.VERIFIED },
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
    });
  }

  async transitionRoundStatus(
    roundId: string,
    currentStatus: RoundStatus,
    nextStatus: RoundStatus,
    data: {
      disbursedAt?: Date;
      receivedAt?: Date;
      disbursementReferenceNumber?: string | null;
      disbursementProofUrl?: string | null;
      receiptNotes?: string | null;
    },
    tx: Prisma.TransactionClient,
  ) {
    const result = await tx.round.updateMany({
      where: { id: roundId, status: currentStatus },
      data: { status: nextStatus, ...data },
    });

    if (result.count !== 1) return null;
    return tx.round.findUnique({ where: { id: roundId } });
  }
}
