import { describe, expect, it } from 'vite-plus/test';

import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';

import { omitSingleRowSubtotals } from './omitSingleRowSubtotals.util';

const LEVELS = ['state', 'place', 'room'];

const toRow = (id: string) => {
  const values = id === '' ? [] : id.split('/');

  return {
    id,
    [TABLE_GROUP_ROW_FIELD]: {
      aggregates: [],
      count: 5,
      isSubtotal: values.length < LEVELS.length,
      path: values.map((value, index) => ({
        columnKey: LEVELS[index],
        label: value,
        value,
      })),
    },
  };
};

const omitFrom = (ids: readonly string[]) =>
  omitSingleRowSubtotals(ids.map((id) => toRow(id))).map(({ id }) => id);

describe('omitSingleRowSubtotals', () => {
  it('leaves out a subtotal with one group under it and keeps one with more', () => {
    expect(
      omitFrom(['a/x/1', 'a/x/2', 'a/x', 'a/y/1', 'a/y', 'a']),
    ).toStrictEqual(['a/x/1', 'a/x/2', 'a/x', 'a/y/1', 'a']);
  });

  it('leaves out every subtotal that repeats the same single group', () => {
    expect(omitFrom(['a', 'a/x', 'a/x/1', 'b/x/1', 'b/x', 'b'])).toStrictEqual([
      'a/x/1',
      'b/x/1',
    ]);
  });

  it('keeps the grand total over a single group', () => {
    expect(omitFrom(['a/x/1', 'a/x', 'a', ''])).toStrictEqual(['a/x/1', '']);
  });

  it('keeps a grand total that is the only row', () => {
    expect(omitFrom([''])).toStrictEqual(['']);
  });

  it('keeps a subtotal whose groups are not in the rows', () => {
    expect(omitFrom(['a', 'b'])).toStrictEqual(['a', 'b']);
  });

  it('keeps a group that has another group under it but is no subtotal', () => {
    const group = toRow('a/x');
    const rows = [
      {
        ...group,
        [TABLE_GROUP_ROW_FIELD]: {
          ...group[TABLE_GROUP_ROW_FIELD],
          isSubtotal: false,
        },
      },
      toRow('a/x/1'),
    ];

    expect(omitSingleRowSubtotals(rows)).toStrictEqual(rows);
  });

  it('keeps rows that are no groups', () => {
    const rows = [{ id: 'one' }, { id: 'two' }];

    expect(omitSingleRowSubtotals(rows)).toStrictEqual(rows);
  });
});
