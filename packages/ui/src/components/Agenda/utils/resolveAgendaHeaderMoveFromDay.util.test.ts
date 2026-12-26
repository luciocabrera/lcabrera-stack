import { describe, expect, it } from 'vite-plus/test';

import { headerMoveFixture } from './resolveAgendaHeaderMove.fixtures';
import { resolveAgendaHeaderMoveFromDay } from './resolveAgendaHeaderMoveFromDay.util';

type DayMove = {
  readonly column: number | undefined;
  readonly expected: string | undefined;
  readonly index: number;
  readonly key: string;
};

const { headers } = headerMoveFixture;

const moveFromDay = ({ column, index, key }: Omit<DayMove, 'expected'>) => {
  const day = headers.days[index];

  if (day === undefined) throw new Error('The fixture has two days');

  return resolveAgendaHeaderMoveFromDay({
    columnIndex: column,
    day,
    headers,
    index,
    key,
  })?.key;
};

describe('resolveAgendaHeaderMoveFromDay', () => {
  it.each<DayMove>([
    { column: undefined, expected: 'r2', index: 1, key: 'ArrowDown' },
    { column: 1, expected: 'r2', index: 1, key: 'ArrowDown' },
    { column: 2, expected: 'r2', index: 1, key: 'ArrowDown' },
    { column: 3, expected: 'r3', index: 1, key: 'ArrowDown' },
    { column: 4, expected: 'r3', index: 1, key: 'ArrowDown' },
    { column: 0, expected: 'r0', index: 0, key: 'ArrowDown' },
    { column: 1, expected: 'r1', index: 0, key: 'ArrowDown' },
    { column: 2, expected: 'r1', index: 0, key: 'ArrowDown' },
  ])(
    'clamps column $column to the columns day $index covers and moves Down to $expected',
    ({ expected, ...move }) => {
      expect(moveFromDay(move)).toBe(expected);
    },
  );

  it.each<DayMove>([
    { column: 3, expected: 'd0', index: 1, key: 'ArrowLeft' },
    { column: 3, expected: undefined, index: 1, key: 'ArrowRight' },
    { column: 0, expected: 'd1', index: 0, key: 'ArrowRight' },
    { column: 0, expected: undefined, index: 0, key: 'ArrowLeft' },
    { column: 3, expected: undefined, index: 1, key: 'ArrowUp' },
    { column: 3, expected: undefined, index: 1, key: 'End' },
  ])(
    'moves $key along the day row from day $index to $expected',
    ({ expected, ...move }) => {
      expect(moveFromDay(move)).toBe(expected);
    },
  );
});
