import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { TableGroupRow, TableRow } from './Table.types';

import { TABLE_GROUP_ROW_FIELD } from './Table.constants';

type Item = {
  readonly id: number;
  readonly name: string;
};

const groupRow: TableRow<Item> = {
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [],
    count: 3,
    isSubtotal: false,
    path: [{ columnKey: 'name', label: 'Ada', value: 'Ada' }],
  },
};

const dataRow: TableRow<Item> = { id: 7, name: 'Ada' };

const readLabel = (row: TableRow<Item>) =>
  row[TABLE_GROUP_ROW_FIELD] === undefined
    ? row.name
    : (row[TABLE_GROUP_ROW_FIELD].path[0]?.label ?? '');

describe('TableRow', () => {
  it('narrows to the data arm when the group summary is absent', () => {
    expect(readLabel(dataRow)).toBe('Ada');
    expect(readLabel(groupRow)).toBe('Ada');
  });

  it('admits a plain data row and a plain group row', () => {
    expectTypeOf<Item>().toExtend<TableRow<Item>>();
    expectTypeOf<TableGroupRow>().toExtend<TableRow<Item>>();
  });

  it('rejects a row that carries both a group summary and a data field', () => {
    expectTypeOf<TableGroupRow & { readonly id: number }>().not.toExtend<
      TableRow<Item>
    >();
  });
});
