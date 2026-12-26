import { describe, expect, it } from 'vite-plus/test';

import type { AgendaTargetPosition } from '#ui/components/Agenda/Agenda.types';

import { headerMoveFixture } from './resolveAgendaHeaderMove.fixtures';
import { resolveAgendaHeaderMoveFromResource } from './resolveAgendaHeaderMoveFromResource.util';

type MoveFromResourceArgs = Omit<ResourceMove, 'expected'> & {
  readonly targets?: readonly AgendaTargetPosition[];
};

type ResourceMove = {
  readonly expected: string | undefined;
  readonly index: number;
  readonly key: string;
};

const { headers } = headerMoveFixture;

const moveFromResource = ({
  index,
  key,
  targets = headerMoveFixture.targets,
}: MoveFromResourceArgs) => {
  const resource = headers.resources[index];

  if (resource === undefined) throw new Error('The fixture has four columns');

  return resolveAgendaHeaderMoveFromResource({
    headers,
    index,
    key,
    resource,
    targets,
  })?.key;
};

describe('resolveAgendaHeaderMoveFromResource', () => {
  it.each<ResourceMove>([
    { expected: 'd0', index: 0, key: 'ArrowUp' },
    { expected: 'd0', index: 1, key: 'ArrowUp' },
    { expected: 'd1', index: 2, key: 'ArrowUp' },
    { expected: 'd1', index: 3, key: 'ArrowUp' },
  ])(
    'moves Up from column $index to $expected, the day whose span covers it',
    ({ expected, ...move }) => {
      expect(moveFromResource(move)).toBe(expected);
    },
  );

  it.each<ResourceMove>([
    { expected: 't1', index: 1, key: 'ArrowDown' },
    { expected: undefined, index: 0, key: 'ArrowDown' },
    { expected: 'r0', index: 1, key: 'ArrowLeft' },
    { expected: 'r2', index: 1, key: 'ArrowRight' },
    { expected: undefined, index: 0, key: 'ArrowLeft' },
    { expected: undefined, index: 3, key: 'ArrowRight' },
    { expected: undefined, index: 1, key: 'Home' },
  ])('moves $key from column $index to $expected', ({ expected, ...move }) => {
    expect(moveFromResource(move)).toBe(expected);
  });

  it("moves Down to its column's first target, not the first one listed", () => {
    expect(
      moveFromResource({
        index: 1,
        key: 'ArrowDown',
        targets: [
          { columnIndex: 1, key: 't1-next', order: 1 },
          ...headerMoveFixture.targets,
        ],
      }),
    ).toBe('t1');
  });
});
