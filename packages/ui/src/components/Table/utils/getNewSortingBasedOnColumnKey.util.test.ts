import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { getNewSortingBasedOnColumnKey } from './getNewSortingBasedOnColumnKey.util';

type PickArgs = Parameters<typeof getNewSortingBasedOnColumnKey<Row>>[0];

type Row = { age: number; id: string; name: string };

describe('getNewSortingBasedOnColumnKey', () => {
  it('adds a new sort entry when column has no existing sort', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [],
      sorting: 'asc',
    });

    expect(result).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
  });

  it('updates sort direction in-place when column already has a sort entry', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'name', direction: 'asc' },
      ],
      sorting: 'desc',
    });

    expect(result).toStrictEqual([
      { columnKey: 'id', direction: 'asc' },
      { columnKey: 'name', direction: 'desc' },
    ]);
  });

  it('preserves order of other columns when updating in-place', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'id',
      existingSorting: [
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'name', direction: 'asc' },
      ],
      sorting: 'desc',
    });

    expect(result[0]).toStrictEqual({ columnKey: 'id', direction: 'desc' });
    expect(result[1]).toStrictEqual({ columnKey: 'name', direction: 'asc' });
  });

  it('removes the sort entry when sorting is undefined', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'name', direction: 'desc' },
      ],
      sorting: undefined,
    });

    expect(result).toStrictEqual([{ columnKey: 'id', direction: 'asc' }]);
  });

  it('is a no-op remove when column has no existing sort and sorting is undefined', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'age',
      existingSorting: [{ columnKey: 'name', direction: 'asc' }],
      sorting: undefined,
    });

    expect(result).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
  });

  it('defaults existingSorting to empty array when not provided', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'id',
      sorting: 'asc',
    });

    expect(result).toStrictEqual([{ columnKey: 'id', direction: 'asc' }]);
  });

  it('appends a second column after the first in the default multiple mode', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [{ columnKey: 'age', direction: 'desc' }],
      sorting: 'asc',
    });

    expect(result).toStrictEqual([
      { columnKey: 'age', direction: 'desc' },
      { columnKey: 'name', direction: 'asc' },
    ]);
  });

  it('replaces the whole sort with the picked column in single mode', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [{ columnKey: 'age', direction: 'desc' }],
      sorting: 'asc',
      sortMode: 'single',
    });

    expect(result).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
  });

  it('clears the sorted column in single mode', () => {
    const result = getNewSortingBasedOnColumnKey<Row>({
      columnKey: 'name',
      existingSorting: [{ columnKey: 'name', direction: 'asc' }],
      sorting: undefined,
      sortMode: 'single',
    });

    expect(result).toStrictEqual([]);
  });

  it.each<{
    readonly expected: SortingState<Row>;
    readonly pick: Partial<PickArgs>;
    readonly title: string;
  }>([
    {
      expected: [{ columnKey: 'name', direction: 'asc' }],
      pick: {},
      title: 'gives way as a whole to another column',
    },
    {
      expected: [
        { columnKey: 'id', direction: 'desc' },
        { columnKey: 'age', direction: 'asc' },
        { columnKey: 'name', direction: 'asc' },
      ],
      pick: { shouldKeepDefaultSorting: true },
      title: 'stays when the caller asks to keep it',
    },
    {
      expected: [
        { columnKey: 'id', direction: 'desc' },
        { columnKey: 'age', direction: 'desc' },
      ],
      pick: { columnKey: 'age', sorting: 'desc' },
      title: 'turns only the column picked among its own',
    },
    {
      expected: [
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'age', direction: 'asc' },
      ],
      pick: { replacesColumnKey: 'id' },
      title: 'keeps the others when a column takes the place of one',
    },
    {
      expected: [{ columnKey: 'age', direction: 'asc' }],
      pick: { columnKey: 'id', sorting: undefined },
      title: 'keeps the others when a column is cleared',
    },
    {
      expected: [{ columnKey: 'name', direction: 'asc' }],
      pick: {
        replacesColumnKey: 'id',
        shouldKeepDefaultSorting: true,
        sortMode: 'single',
      },
      title: "is replaced in sortMode 'single' whatever else is asked",
    },
  ])('with the starting order in use: $title', ({ expected, pick }) => {
    expect(
      getNewSortingBasedOnColumnKey<Row>({
        columnKey: 'name',
        existingSorting: [
          { columnKey: 'id', direction: 'desc' },
          { columnKey: 'age', direction: 'asc' },
        ],
        isDefaultSortingActive: true,
        sorting: 'asc',
        ...pick,
      }),
    ).toStrictEqual(expected);
  });

  it.each<
    Pick<PickArgs, 'columnKey' | 'replacesColumnKey'> & {
      readonly expected: SortingState<Row>;
      readonly title: string;
    }
  >([
    {
      columnKey: 'name',
      expected: [
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'age', direction: 'desc' },
      ],
      replacesColumnKey: 'id',
      title: 'puts a new column in the place of the replaced one',
    },
    {
      columnKey: 'age',
      expected: [
        { columnKey: 'age', direction: 'asc' },
        { columnKey: 'id', direction: 'desc' },
      ],
      replacesColumnKey: 'id',
      title: 'changes places with a sorted column in front of it',
    },
    {
      columnKey: 'id',
      expected: [
        { columnKey: 'age', direction: 'desc' },
        { columnKey: 'id', direction: 'asc' },
      ],
      replacesColumnKey: 'age',
      title: 'changes places with a sorted column behind it',
    },
    {
      columnKey: 'id',
      expected: [
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'age', direction: 'desc' },
      ],
      replacesColumnKey: 'id',
      title: 'only turns a column that replaces itself',
    },
    {
      columnKey: 'name',
      expected: [
        { columnKey: 'id', direction: 'desc' },
        { columnKey: 'age', direction: 'desc' },
        { columnKey: 'name', direction: 'asc' },
      ],
      replacesColumnKey: 'actions',
      title: 'adds the column behind when the replaced one is not sorted',
    },
  ])(
    'replacesColumnKey: $title',
    ({ columnKey, expected, replacesColumnKey }) => {
      expect(
        getNewSortingBasedOnColumnKey<Row>({
          columnKey,
          existingSorting: [
            { columnKey: 'id', direction: 'desc' },
            { columnKey: 'age', direction: 'desc' },
          ],
          replacesColumnKey,
          sorting: 'asc',
        }),
      ).toStrictEqual(expected);
    },
  );
});
