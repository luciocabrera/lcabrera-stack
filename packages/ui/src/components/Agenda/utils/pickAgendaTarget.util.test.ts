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

describe('pickAgendaTarget', () => {
  it.each([
    { corner: 0, from: 1, move: { columnIndex: 0, rowIndex: 0 }, to: 'a0' },
    { corner: -1, from: 0, move: { columnIndex: 2, rowIndex: 2 }, to: 'c1' },
    {
      corner: undefined,
      from: 0,
      move: { columnIndex: 0, rowIndex: 1 },
      to: 'a1',
    },
    {
      corner: undefined,
      from: 1,
      move: { columnIndex: 0, rowIndex: 9 },
      to: 'a2',
    },
    {
      corner: undefined,
      from: 1,
      move: { columnIndex: 0, rowIndex: -4 },
      to: 'a0',
    },
    {
      corner: undefined,
      from: 2,
      move: { columnIndex: 1, rowIndex: 2 },
      to: 'long',
    },
    {
      corner: undefined,
      from: 4,
      move: { columnIndex: 1, rowIndex: 1 },
      to: 'a2',
    },
    {
      corner: undefined,
      from: 0,
      move: { columnIndex: -1, rowIndex: 0 },
      to: 'a0',
    },
  ])(
    'picks $to from target $from for the move $move.columnIndex, $move.rowIndex',
    ({ corner, from, move, to }) => {
      const current = TARGETS[from] ?? TARGETS[0];

      expect(
        current &&
          pickAgendaTarget({
            corner,
            current,
            move,
            targets: TARGETS,
          }),
      ).toBe(TARGETS.find((entry) => entry.key === to));
    },
  );
});
