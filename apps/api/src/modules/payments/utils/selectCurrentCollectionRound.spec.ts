import { RoundStatus } from '@/generated/prisma/client';
import { selectCurrentCollectionRound } from './selectCurrentCollectionRound';

describe('selectCurrentCollectionRound', () => {
  it('progresses from Turn 1 to Turn 2 in the active cycle', () => {
    const turn2Round = {
      id: 'round-2',
      cycleNumber: 1,
      roundNumber: 2,
      status: RoundStatus.PENDING,
      _count: { payments: 1 },
    };

    const result = selectCurrentCollectionRound(
      [
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: RoundStatus.DISBURSED,
          _count: { payments: 2 },
        },
        turn2Round,
      ],
      2,
    );

    expect(result).toEqual(turn2Round);
  });

  it('gates Cycle 2 while Cycle 1 has DISBURSED unreceived rounds', () => {
    const result = selectCurrentCollectionRound(
      [
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: RoundStatus.RECEIVED,
          _count: { payments: 2 },
        },
        {
          id: 'round-2',
          cycleNumber: 1,
          roundNumber: 2,
          status: RoundStatus.DISBURSED,
          _count: { payments: 2 },
        },
        {
          id: 'round-3',
          cycleNumber: 2,
          roundNumber: 1,
          status: RoundStatus.PENDING,
          _count: { payments: 0 },
        },
      ],
      2,
    );

    expect(result).toBeNull();
  });

  it('opens Cycle 2 Turn 1 once all Cycle 1 rounds are RECEIVED', () => {
    const cycle2Turn1 = {
      id: 'round-3',
      cycleNumber: 2,
      roundNumber: 1,
      status: RoundStatus.PENDING,
      _count: { payments: 0 },
    };

    const result = selectCurrentCollectionRound(
      [
        {
          id: 'round-1',
          cycleNumber: 1,
          roundNumber: 1,
          status: RoundStatus.RECEIVED,
          _count: { payments: 2 },
        },
        {
          id: 'round-2',
          cycleNumber: 1,
          roundNumber: 2,
          status: RoundStatus.RECEIVED,
          _count: { payments: 2 },
        },
        cycle2Turn1,
      ],
      2,
    );

    expect(result).toEqual(cycle2Turn1);
  });
});
