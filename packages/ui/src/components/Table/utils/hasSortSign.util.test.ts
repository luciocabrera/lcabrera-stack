import { describe, expect, it } from 'vite-plus/test';

import { hasSortSign } from './hasSortSign.util';

type Row = { readonly name: string };

const COLUMN = { key: 'name' } as const;

describe('hasSortSign', () => {
  it('holds for every sortable column while the column menu is on', () => {
    expect(
      hasSortSign<Row>({
        column: COLUMN,
        hasColumnMenu: true,
        isSorted: false,
      }),
    ).toBe(true);
  });

  it('holds for a sorted column only while the column menu is off', () => {
    expect(
      [true, false].map((isSorted) =>
        hasSortSign<Row>({ column: COLUMN, hasColumnMenu: false, isSorted }),
      ),
    ).toStrictEqual([true, false]);
  });

  it('never holds for a column without a header to sort from', () => {
    expect(
      [
        { ...COLUMN, isSortable: false },
        { ...COLUMN, isHeaderHidden: true },
        { key: 'actions' } as const,
      ].map((column) =>
        hasSortSign<Row>({ column, hasColumnMenu: true, isSorted: true }),
      ),
    ).toStrictEqual([false, false, false]);
  });
});
