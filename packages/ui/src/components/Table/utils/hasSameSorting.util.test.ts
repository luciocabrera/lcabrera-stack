import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '../Table.types';

import { hasSameSorting } from './hasSameSorting.util';

type Row = { readonly id: string; readonly name: string };

const SORTING: SortingState<Row> = [
  { columnKey: 'id', direction: 'asc' },
  { columnKey: 'name', direction: 'desc' },
];

describe('hasSameSorting', () => {
  it('is true for the same columns in the same order and direction', () => {
    expect(
      hasSameSorting<Row>({
        left: SORTING,
        right: SORTING.map(({ columnKey, direction }) =>
          Object.fromEntries([
            ['direction', direction],
            ['columnKey', columnKey],
          ]),
        ) as SortingState<Row>,
      }),
    ).toBe(true);
  });

  it('reads a missing sort as no sort', () => {
    expect(hasSameSorting<Row>({ right: [] })).toBe(true);
    expect(hasSameSorting<Row>({ right: SORTING })).toBe(false);
  });

  it.each([
    { kind: 'order', right: SORTING.toReversed() },
    { kind: 'length', right: SORTING.slice(0, 1) },
    {
      kind: 'direction',
      right: SORTING.map(({ columnKey }) => ({
        columnKey,
        direction: 'asc' as const,
      })),
    },
  ])('is false for another $kind', ({ right }) => {
    expect(hasSameSorting({ left: SORTING, right })).toBe(false);
    expect(hasSameSorting({ left: right, right: SORTING })).toBe(false);
  });
});
