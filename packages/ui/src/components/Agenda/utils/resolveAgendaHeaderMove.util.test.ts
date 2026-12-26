import { describe, expect, it } from 'vite-plus/test';

import { headerMoveFixture } from './resolveAgendaHeaderMove.fixtures';
import { resolveAgendaHeaderMove } from './resolveAgendaHeaderMove.util';

describe('resolveAgendaHeaderMove', () => {
  it.each([
    { columnIndex: 1, expected: 'r1', from: 't1', key: 'ArrowUp' },
    { columnIndex: 1, expected: undefined, from: 't1', key: 'ArrowLeft' },
    { columnIndex: 3, expected: 'r3', from: 'd1', key: 'ArrowDown' },
    { columnIndex: 3, expected: 'd0', from: 'd1', key: 'ArrowLeft' },
    { columnIndex: 1, expected: 'd0', from: 'r1', key: 'ArrowUp' },
    { columnIndex: 1, expected: 't1', from: 'r1', key: 'ArrowDown' },
    { columnIndex: 1, expected: undefined, from: 'elsewhere', key: 'ArrowUp' },
    { columnIndex: 1, expected: undefined, from: undefined, key: 'ArrowUp' },
  ])(
    'moves $key from $from, last in column $columnIndex, to $expected',
    ({ columnIndex, expected, from, key }) => {
      expect(
        resolveAgendaHeaderMove({
          columnIndex,
          fromKey: from,
          ...headerMoveFixture,
          key,
        })?.key,
      ).toBe(expected);
    },
  );
});
