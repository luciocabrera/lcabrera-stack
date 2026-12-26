import { describe, expect, it } from 'vite-plus/test';

import { headerMoveFixture } from './resolveAgendaHeaderMove.fixtures';
import { resolveAgendaHeaderMoveFromTarget } from './resolveAgendaHeaderMoveFromTarget.util';

const { headers } = headerMoveFixture;

describe('resolveAgendaHeaderMoveFromTarget', () => {
  it.each([
    { column: 1, expected: 'r1', key: 'ArrowUp', order: 0 },
    { column: 3, expected: 'r3', key: 'ArrowUp', order: 0 },
    { column: 1, expected: undefined, key: 'ArrowUp', order: 1 },
    { column: 1, expected: undefined, key: 'ArrowLeft', order: 0 },
  ])(
    'moves $key from the target at order $order in column $column to $expected',
    ({ column, expected, key, order }) => {
      expect(
        resolveAgendaHeaderMoveFromTarget({
          headers,
          key,
          target: { columnIndex: column, key: 'target', order },
        })?.key,
      ).toBe(expected);
    },
  );
});
