import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '../Table.types';

import { limitSortingToSortMode } from './limitSortingToSortMode.util';

type Row = { readonly age: number; readonly id: string; readonly name: string };

const SORTING: SortingState<Row> = [
  { columnKey: 'age', direction: 'asc' },
  { columnKey: 'name', direction: 'desc' },
  { columnKey: 'id', direction: 'asc' },
];

describe('limitSortingToSortMode', () => {
  it('keeps every key in the default multiple mode', () => {
    expect(limitSortingToSortMode<Row>({ sorting: SORTING })).toBe(SORTING);
  });

  it('keeps only the primary key in single mode', () => {
    expect(
      limitSortingToSortMode<Row>({ sorting: SORTING, sortMode: 'single' }),
    ).toStrictEqual([{ columnKey: 'age', direction: 'asc' }]);
  });

  it('keeps an empty sort empty in single mode', () => {
    expect(
      limitSortingToSortMode<Row>({ sorting: [], sortMode: 'single' }),
    ).toStrictEqual([]);
  });
});
