import { RoundStatus } from '@/generated/prisma/client';

export interface CollectionRoundCandidate {
  id: string;
  cycleNumber: number;
  roundNumber: number;
  status: RoundStatus;
  _count: {
    payments: number;
  };
}

export function selectCurrentCollectionRound<
  T extends CollectionRoundCandidate,
>(rounds: T[], memberCount: number): T | null {
  const activeCycle = rounds.find(
    (round) =>
      round._count.payments < memberCount ||
      round.status !== RoundStatus.RECEIVED,
  )?.cycleNumber;

  if (!activeCycle) return null;

  return (
    rounds.find(
      (round) =>
        round.cycleNumber === activeCycle &&
        round.status === RoundStatus.PENDING &&
        round._count.payments < memberCount,
    ) ?? null
  );
}
