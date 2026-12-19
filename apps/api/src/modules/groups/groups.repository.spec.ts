import { PrismaService } from '@/database/prisma.service';
import { GroupsRepository } from './groups.repository';

describe('GroupsRepository', () => {
  let repository: GroupsRepository;
  let findFirst: jest.Mock;
  let findMany: jest.Mock;

  beforeEach(() => {
    findFirst = jest.fn();
    findMany = jest.fn();
    repository = new GroupsRepository({
      group: { findFirst, findMany },
    } as unknown as PrismaService);
  });

  describe('getGroupById', () => {
    it('restricts group query to organizer or member and avoids duplicate round.payments include', async () => {
      findFirst.mockResolvedValue(null);

      await repository.getGroupById('group-1', 'user-1');

      expect(findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'group-1',
            OR: [
              { organizerId: 'user-1' },
              {
                memberships: {
                  some: { userId: 'user-1' },
                },
              },
            ],
          },
          include: expect.objectContaining({
            rounds: {
              orderBy: [{ cycleNumber: 'asc' }, { roundNumber: 'asc' }],
            },
            payments: true,
          }),
        }),
      );
    });
  });

  describe('findGroupAccessSummary', () => {
    it('selects scalar group metadata and minimal relations without blob columns', async () => {
      findFirst.mockResolvedValue(null);

      await repository.findGroupAccessSummary('group-1', 'user-1');

      expect(findFirst).toHaveBeenCalledWith({
        where: {
          id: 'group-1',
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
    });
  });

  describe('getUserGroup', () => {
    it('restricts query and omits paymentAccounts and contactNumber', async () => {
      findMany.mockResolvedValue([]);

      await repository.getUserGroup('user-1');

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              { organizerId: 'user-1' },
              {
                memberships: {
                  some: { userId: 'user-1' },
                },
              },
            ],
          },
          include: expect.objectContaining({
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
          }),
          orderBy: { createdAt: 'desc' },
          take: 50,
        }),
      );
    });
  });
});
