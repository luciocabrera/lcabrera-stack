import { describe, expect, it } from 'vite-plus/test';

import type {
  AgendaBlock,
  AgendaCell,
} from '#ui/components/Agenda/Agenda.types';

import { getAgendaColumnTargets } from './getAgendaColumnTargets.util';

type CellArgs = {
  readonly isFree: boolean;
  readonly start: number;
};

const cell = ({ isFree, start }: CellArgs) =>
  ({
    key: `slot-${String(start)}`,
    slot: isFree ? {} : undefined,
    start,
  }) as unknown as AgendaCell;

type BlockArgs = {
  readonly end: number;
  readonly lane: number;
  readonly name: string;
  readonly start: number;
};

const block = ({ end, lane, name, start }: BlockArgs) =>
  ({ end, key: name, lane, start }) as unknown as AgendaBlock;

describe('getAgendaColumnTargets', () => {
  it('orders the free slots and the blocks of a column by time, then by lane', () => {
    const targets = getAgendaColumnTargets({
      blocks: [
        block({ end: 60, lane: 1, name: 'late', start: 30 }),
        block({ end: 45, lane: 0, name: 'early', start: 30 }),
      ],
      cells: [
        cell({ isFree: true, start: 0 }),
        cell({ isFree: false, start: 15 }),
        cell({ isFree: false, start: 30 }),
        cell({ isFree: true, start: 60 }),
      ],
      columnIndex: 2,
      slotMinutes: 15,
    });

    expect(targets).toEqual([
      { columnIndex: 2, end: 15, key: 'slot-0', order: 0, start: 0 },
      { columnIndex: 2, end: 45, key: 'early', order: 1, start: 30 },
      { columnIndex: 2, end: 60, key: 'late', order: 2, start: 30 },
      { columnIndex: 2, end: 75, key: 'slot-60', order: 3, start: 60 },
    ]);
  });
});
