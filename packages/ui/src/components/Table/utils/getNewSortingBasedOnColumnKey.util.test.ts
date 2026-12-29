import { describe, expect, it } from 'vite-plus/test';

import { getNewSortingBasedOnColumnKey } from './getNewSortingBasedOnColumnKey.util';

type Row = { age: number; id: string; name: string };

const replace = (
  args: Pick<
    Parameters<typeof getNewSortingBasedOnColumnKey<Row>>[0],
    'columnKey' | 'replacesColumnKey'
  >,
) =>
  getNewSortingBasedOnColumnKey<Row>({
    existingSorting: [
      { columnKey: 'id', direction: 'desc' },
      { columnKey: 'age', direction: 'desc' },
    ],
    sorting: 'asc',
    ...args,
  });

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

  describe('with the starting order in use', () => {
    const existingSorting = [
      { columnKey: 'id', direction: 'desc' },
      { columnKey: 'age', direction: 'asc' },
    ] as const;
    const pick = (
      args: Partial<Parameters<typeof getNewSortingBasedOnColumnKey<Row>>[0]>,
    ) =>
      getNewSortingBasedOnColumnKey<Row>({
        columnKey: 'name',
        existingSorting: [...existingSorting],
        isDefaultSortingActive: true,
        sorting: 'asc',
        ...args,
      });

    it('gives way as a whole to another column', () => {
      expect(pick({})).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
    });

    it('stays when the caller asks to keep it', () => {
      expect(pick({ shouldKeepDefaultSorting: true })).toStrictEqual([
        ...existingSorting,
        { columnKey: 'name', direction: 'asc' },
      ]);
    });

    it('turns only the column picked among its own', () => {
      expect(pick({ columnKey: 'age', sorting: 'desc' })).toStrictEqual([
        { columnKey: 'id', direction: 'desc' },
        { columnKey: 'age', direction: 'desc' },
      ]);
    });

    it('keeps the others when a column takes the place of one', () => {
      expect(pick({ replacesColumnKey: 'id' })).toStrictEqual([
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'age', direction: 'asc' },
      ]);
    });

    it('keeps the others when a column is cleared', () => {
      expect(pick({ columnKey: 'id', sorting: undefined })).toStrictEqual([
        { columnKey: 'age', direction: 'asc' },
      ]);
    });

    it("is replaced in sortMode 'single' whatever else is asked", () => {
      expect(
        pick({
          replacesColumnKey: 'id',
          shouldKeepDefaultSorting: true,
          sortMode: 'single',
        }),
      ).toStrictEqual([{ columnKey: 'name', direction: 'asc' }]);
    });
  });

  describe('replacesColumnKey', () => {
    it('puts a new column in the place of the replaced one', () => {
      expect(
        replace({ columnKey: 'name', replacesColumnKey: 'id' }),
      ).toStrictEqual([
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'age', direction: 'desc' },
      ]);
    });

    it('changes the places of two sorted columns, the replaced one with its direction', () => {
      expect(
        replace({ columnKey: 'age', replacesColumnKey: 'id' }),
      ).toStrictEqual([
        { columnKey: 'age', direction: 'asc' },
        { columnKey: 'id', direction: 'desc' },
      ]);
      expect(
        replace({ columnKey: 'id', replacesColumnKey: 'age' }),
      ).toStrictEqual([
        { columnKey: 'age', direction: 'desc' },
        { columnKey: 'id', direction: 'asc' },
      ]);
    });

    it('only turns the direction of a column that replaces itself', () => {
      expect(
        replace({ columnKey: 'id', replacesColumnKey: 'id' }),
      ).toStrictEqual([
        { columnKey: 'id', direction: 'asc' },
        { columnKey: 'age', direction: 'desc' },
      ]);
    });

    it('adds the column behind the others when the replaced one is not sorted', () => {
      expect(
        replace({ columnKey: 'name', replacesColumnKey: 'actions' }),
      ).toStrictEqual([
        { columnKey: 'id', direction: 'desc' },
        { columnKey: 'age', direction: 'desc' },
        { columnKey: 'name', direction: 'asc' },
      ]);
    });
  });
});
