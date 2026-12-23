import { PaymentsRepository } from './payments.repository';
import { PrismaService } from '@/database/prisma.service';

describe('PaymentsRepository', () => {
  const findMany = jest.fn().mockResolvedValue([]);
  const findFirst = jest.fn();
  const roundFindMany = jest.fn().mockResolvedValue([]);
  const updateMany = jest.fn();
  const findUnique = jest.fn();
  const prisma = {
    payment: { findMany, findFirst, updateMany, findUnique },
    group: { findMany },
    round: { findMany: roundFindMany },
  } as unknown as PrismaService;
  const repository = new PaymentsRepository(prisma);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('selects only public user fields for pending payments', async () => {
    await repository.findPendingPaymentsByGroupId('group-1');

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          user: {
            select: { id: true, name: true, email: true },
          },
        }),
        take: 100,
      }),
    );
  });

  it('atomically verifies or rejects pending payment with updatedAt CAS guard and returns null on concurrent ABA race', async () => {
    const expectedUpdatedAt = new Date('2026-01-01T00:00:00.000Z');
    updateMany.mockResolvedValue({ count: 1 });
    findUnique.mockResolvedValue({ id: 'payment-1', status: 'VERIFIED' });

    const verified = await repository.updatePaymentStatusVerified(
      'payment-1',
      expectedUpdatedAt,
    );

    expect(updateMany).toHaveBeenCalledWith({
      where: {
        id: 'payment-1',
        status: 'PENDING',
        updatedAt: expectedUpdatedAt,
      },
      data: {
        status: 'VERIFIED',
        verificationSource: 'ORGANIZER_APPROVED',
        verifiedAt: expect.any(Date),
      },
    });
    expect(verified).toEqual({ id: 'payment-1', status: 'VERIFIED' });

    updateMany.mockResolvedValue({ count: 0 });
    const raced = await repository.updatePaymentStatusVerified(
      'payment-1',
      expectedUpdatedAt,
    );
    expect(raced).toBeNull();

    await expect(
      repository.updatePaymentStatusRejected(
        'payment-1',
        expectedUpdatedAt,
        'Invalid receipt',
        'proof-url',
      ),
    ).resolves.toBeNull();
    expect(updateMany).toHaveBeenLastCalledWith({
      where: {
        id: 'payment-1',
        status: 'PENDING',
        updatedAt: expectedUpdatedAt,
      },
      data: {
        status: 'REJECTED',
        rejectionReason: 'Invalid receipt',
        rejectionProofUrl: 'proof-url',
      },
    });
  });

  it('guards payment resubmission against concurrent status transitions', async () => {
    updateMany.mockResolvedValue({ count: 1 });
    findUnique.mockResolvedValue({ id: 'payment-1', status: 'PENDING' });

    const resubmitted = await repository.resubmitPaymentRecord(
      'payment-1',
      ['REJECTED'],
      { status: 'PENDING' },
    );

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-1', status: { in: ['REJECTED'] } },
      data: { status: 'PENDING' },
    });
    expect(resubmitted).toEqual({ id: 'payment-1', status: 'PENDING' });

    updateMany.mockResolvedValue({ count: 0 });
    await expect(
      repository.resubmitPaymentRecord('payment-1', ['REJECTED'], {
        status: 'PENDING',
      }),
    ).resolves.toBeNull();
  });

  it('includes managed groups in findUserActiveGroupsWithMemberships and omits blob columns', async () => {
    await repository.findUserActiveGroupsWithMemberships('user-1');

    expect(findMany).toHaveBeenCalledWith({
      where: {
        startDate: { not: null },
        OR: [
          { organizerId: 'user-1' },
          {
            memberships: {
              some: { userId: 'user-1' },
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
  });

  it('queries rounds ordered by cycle and round with VERIFIED payment counts', async () => {
    const rounds = [
      {
        id: 'round-1',
        cycleNumber: 1,
        roundNumber: 1,
        status: 'PENDING',
        _count: { payments: 1 },
      },
    ];
    roundFindMany.mockResolvedValueOnce(rounds);

    const result =
      await repository.findRoundsWithVerifiedPaymentCounts('group-1');

    expect(roundFindMany).toHaveBeenCalledWith({
      where: { groupId: 'group-1' },
      orderBy: [{ cycleNumber: 'asc' }, { roundNumber: 'asc' }],
      include: {
        _count: {
          select: {
            payments: {
              where: { status: 'VERIFIED' },
            },
          },
        },
      },
    });
    expect(result).toEqual(rounds);
  });

  it('checks both proofUrl and rejectionProofUrl in hasPaymentWithProofKey with optional excludePaymentId', async () => {
    findFirst.mockResolvedValueOnce({ id: 'payment-1' });

    await expect(
      repository.hasPaymentWithProofKey('groups/u1/payment-proof/a.jpg'),
    ).resolves.toBe(true);
    expect(findFirst).toHaveBeenLastCalledWith({
      where: {
        OR: [
          { proofUrl: 'groups/u1/payment-proof/a.jpg' },
          { rejectionProofUrl: 'groups/u1/payment-proof/a.jpg' },
        ],
      },
      select: { id: true },
    });

    findFirst.mockResolvedValueOnce(null);

    await expect(
      repository.hasPaymentWithProofKey(
        'groups/org-1/rejection-proof/r.jpg',
        'payment-2',
      ),
    ).resolves.toBe(false);
    expect(findFirst).toHaveBeenLastCalledWith({
      where: {
        id: { not: 'payment-2' },
        OR: [
          { proofUrl: 'groups/org-1/rejection-proof/r.jpg' },
          { rejectionProofUrl: 'groups/org-1/rejection-proof/r.jpg' },
        ],
      },
      select: { id: true },
    });
  });
});
