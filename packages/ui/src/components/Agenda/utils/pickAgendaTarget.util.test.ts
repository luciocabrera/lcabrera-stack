import { describe, expect, it } from 'vite-plus/test';

import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';

import { pickAgendaTarget } from './pickAgendaTarget.util';

type TargetArgs = {
  readonly column: number;
  readonly end?: number;
  readonly name: string;
  readonly order: number;
  readonly start: number;
};

const target = ({
  column,
  end,
  name,
  order,
  start,
}: TargetArgs): AgendaTarget => ({
  columnIndex: column,
  end: end ?? start + 15,
  key: name,
  order,
  start,
});

const TARGETS = [
  target({ column: 0, name: 'a0', order: 0, start: 0 }),
  target({ column: 0, name: 'a1', order: 1, start: 15 }),
  target({ column: 0, name: 'a2', order: 2, start: 30 }),
  target({ column: 2, end: 45, name: 'long', order: 0, start: 0 }),
  target({ column: 2, name: 'c1', order: 1, start: 45 }),
];

const NEAREST_CASES = [
  {
    case: 'the one that starts where the current one starts',
    targets: [
      target({ column: 1, end: 30, name: 'before', order: 0, start: 0 }),
      target({ column: 1, name: 'at', order: 1, start: 30 }),
    ],
    to: 'at',
  },
  {
    case: 'the one with the smaller gap, later in the column',
    targets: [
      target({ column: 1, name: 'early', order: 0, start: 0 }),
      target({ column: 1, name: 'later', order: 1, start: 40 }),
    ],
    to: 'later',
  },
  {
    case: 'the one with the smaller gap, earlier in the column',
    targets: [
      target({ column: 1, name: 'close', order: 0, start: 10 }),
      target({ column: 1, name: 'far', order: 1, start: 50 }),
    ],
    to: 'close',
  },
];

describe('pickAgendaTarget', () => {
  it.each([
    { from: 0, move: { columnIndex: 0, rowIndex: 1 }, to: 'a1' },
    { from: 1, move: { columnIndex: 0, rowIndex: 9 }, to: 'a2' },
    { from: 1, move: { columnIndex: 0, rowIndex: -4 }, to: 'a0' },
    { from: 2, move: { columnIndex: 1, rowIndex: 2 }, to: 'long' },
    { from: 4, move: { columnIndex: 1, rowIndex: 1 }, to: 'a2' },
    { from: 0, move: { columnIndex: -1, rowIndex: 0 }, to: 'a0' },
  ])(
    'picks $to from target $from for the move $move.columnIndex, $move.rowIndex',
    ({ from, move, to }) => {
      const current = TARGETS[from] ?? TARGETS[0];

      expect(
        current && pickAgendaTarget({ current, move, targets: TARGETS }),
      ).toBe(TARGETS.find((entry) => entry.key === to));
    },
  );

  it.each(NEAREST_CASES)(
    'picks $case in the next column',
    ({ targets, to }) => {
      const current = target({
        column: 0,
        name: 'current',
        order: 0,
        start: 30,
      });

      expect(
        pickAgendaTarget({
          current,
          move: { columnIndex: 1, rowIndex: 0 },
          targets: [current, ...targets],
        }),
      ).toBe(targets.find((entry) => entry.key === to));
    },
  );
});
