import { describe, expect, it } from 'vite-plus/test';

import type { ColumnSizingState, TableColumn } from '../Table.types';

import { getPinnedColumnOffsets } from './getPinnedColumnOffsets.util';
import { SORT_SIGN_ROOM } from './sortSign.constants';
import { withSortSignOffsets } from './withSortSignOffsets.util';

type Row = { readonly age: number; readonly id: number; readonly name: string };

const COLUMNS: readonly TableColumn<Row>[] = [
  { key: 'id', label: 'Id', minWidth: 60 },
  { isSortable: false, key: 'age', label: 'Age', minWidth: 80 },
  { key: 'name', label: 'Name', minWidth: 100 },
];

const createState = (sizing: Readonly<Record<string, number>> = {}) => {
  const columnSizing = sizing as ColumnSizingState<Row>;

  return {
    columnSizing,
    pinnedColumnOffsets: getPinnedColumnOffsets<Row>({
      columnPinning: { left: ['id', 'age', 'name'], right: [] },
      columnSizing,
      effectiveColumns: COLUMNS,
    }),
    pinnedColumnPartition: {
      centerCols: [],
      leftPinnedCols: [...COLUMNS],
      rightPinnedCols: [],
    },
    sorting: [],
  };
};

const nameOffset = (args: Parameters<typeof withSortSignOffsets<Row>>[0]) =>
  withSortSignOffsets<Row>(args).name?.offset;

describe('withSortSignOffsets', () => {
  it('moves a pinned column by the sign of each sortable column before it', () => {
    expect(
      [true, false].map((columnMenu) =>
        nameOffset({
          columnsState: createState(),
          features: { columnMenu, sortSign: true },
        }),
      ),
    ).toStrictEqual([140 + SORT_SIGN_ROOM, 140]);
  });

  it('moves it by a sorted column alone while the column menu is off', () => {
    expect(
      nameOffset({
        columnsState: {
          ...createState(),
          sorting: [{ columnKey: 'id', direction: 'asc' }],
        },
        features: { columnMenu: false, sortSign: true },
      }),
    ).toBe(140 + SORT_SIGN_ROOM);
  });

  it('leaves a column its reader made wide enough where it was', () => {
    expect(
      nameOffset({
        columnsState: createState({ id: 200 }),
        features: { columnMenu: true, sortSign: true },
      }),
    ).toBe(280);
  });

  it('returns the stored offsets as they are when nothing is pinned', () => {
    const state = { ...createState(), pinnedColumnOffsets: {} };

    expect(
      withSortSignOffsets<Row>({
        columnsState: state,
        features: { columnMenu: true, sortSign: true },
      }),
    ).toBe(state.pinnedColumnOffsets);
  });
});
