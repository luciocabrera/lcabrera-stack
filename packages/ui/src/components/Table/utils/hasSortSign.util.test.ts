import { describe, expect, it } from 'vite-plus/test';

import { hasSortSign } from './hasSortSign.util';

type Row = { readonly name: string };

const COLUMN = { key: 'name' } as const;

const MENU_OFF = { columnMenu: false, sortSign: true } as const;

const MENU_ON = { columnMenu: true, sortSign: true } as const;

describe('hasSortSign', () => {
  it('holds for every sortable column while the column menu is on', () => {
    expect(
      hasSortSign<Row>({
        column: COLUMN,
        features: MENU_ON,
        isSorted: false,
      }),
    ).toBe(true);
  });

  it('holds for a sorted column only while the column menu is off', () => {
    expect(
      [true, false].map((isSorted) =>
        hasSortSign<Row>({ column: COLUMN, features: MENU_OFF, isSorted }),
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
        hasSortSign<Row>({ column, features: MENU_ON, isSorted: true }),
      ),
    ).toStrictEqual([false, false, false]);
  });

  it('never holds with the sort sign off', () => {
    expect(
      [MENU_OFF, MENU_ON].map((features) =>
        hasSortSign<Row>({
          column: COLUMN,
          features: { ...features, sortSign: false },
          isSorted: true,
        }),
      ),
    ).toStrictEqual([false, false]);
  });
});
