import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { TableGridRow, TableGroupRow } from './Table.types';

import { TABLE_GROUP_ROW_FIELD } from './Table.constants';

type Item = {
  readonly id: number;
  readonly name: string;
};

const groupRow: TableGridRow<Item> = {
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [],
    count: 3,
    isSubtotal: false,
    path: [{ columnKey: 'name', label: 'Group of Ada', value: 'Ada' }],
  },
};

const dataRow: TableGridRow<Item> = { id: 7, name: 'Ada' };

const readLabel = (row: TableGridRow<Item>) =>
  row[TABLE_GROUP_ROW_FIELD] === undefined
    ? row.name
    : (row[TABLE_GROUP_ROW_FIELD].path[0]?.label ?? '');

describe('TableGridRow', () => {
  it('narrows to the data arm when the group summary is absent', () => {
    expect(readLabel(dataRow)).toBe('Ada');
  });

  it('narrows to the group arm when the group summary is present', () => {
    expect(readLabel(groupRow)).toBe('Group of Ada');
  });

  it('admits a plain data row and a plain group row', () => {
    expectTypeOf<Item>().toExtend<TableGridRow<Item>>();
    expectTypeOf<TableGroupRow>().toExtend<TableGridRow<Item>>();
  });

  it('rejects a row that carries both a group summary and a data field', () => {
    expectTypeOf<TableGroupRow & { readonly id: number }>().not.toExtend<
      TableGridRow<Item>
    >();
  });
});
