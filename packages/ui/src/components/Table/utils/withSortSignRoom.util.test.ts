import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_MIN_COLUMN_WIDTH } from '../Table.constants';
import { SORT_SIGN_ROOM } from './sortSign.constants';
import { withSortSignRoom } from './withSortSignRoom.util';

type Row = { readonly name: string };

const MENU_ON = {
  features: { columnMenu: true, sortSign: true },
  isSorted: false,
} as const;

describe('withSortSignRoom', () => {
  it('adds the sign to a declared minimum and to the default one', () => {
    expect(
      [
        { key: 'name' as const, label: 'Name', minWidth: 120 },
        { key: 'name' as const, label: 'Name' },
      ].map((column) => withSortSignRoom<Row>({ column, ...MENU_ON }).minWidth),
    ).toStrictEqual([
      120 + SORT_SIGN_ROOM,
      DEFAULT_MIN_COLUMN_WIDTH + SORT_SIGN_ROOM,
    ]);
  });

  it('stays within the declared maximum', () => {
    expect(
      [
        { key: 'name' as const, label: 'Name', maxWidth: 125, minWidth: 120 },
        { key: 'name' as const, label: 'Name', maxWidth: 40 },
        { key: 'name' as const, label: 'Name', maxWidth: 40, minWidth: 80 },
      ].map((column) => withSortSignRoom<Row>({ column, ...MENU_ON }).minWidth),
    ).toStrictEqual([125, 40, 80]);
  });

  it('returns a column without a sign as it is', () => {
    const column = {
      isSortable: false,
      key: 'name' as const,
      label: 'Name',
      minWidth: 120,
    };

    expect(withSortSignRoom<Row>({ column, ...MENU_ON })).toBe(column);
  });
});
