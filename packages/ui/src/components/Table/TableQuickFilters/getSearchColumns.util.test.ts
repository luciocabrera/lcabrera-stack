import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { getSearchColumns } from './getSearchColumns.util';

type Guest = { readonly name: string };

const NAME: TableColumn<Guest> = { key: 'name', label: 'Name' };

const readKeys = (column: TableColumn<Guest>) =>
  getSearchColumns({
    columns: [column],
    quickFilters: [{ columnKey: 'name', placeholder: 'Any name' }],
  });

describe('getSearchColumns', () => {
  it.each([
    { column: NAME, kind: 'a column without a type' },
    { column: { ...NAME, dataType: 'string' } as const, kind: 'a text column' },
    {
      column: {
        ...NAME,
        filterOptionsDescriptor: {
          kind: 'distinct',
          params: { columnName: 'name', tableName: 'guests' },
          transport: 'loader',
        },
      } as const,
      kind: 'a column that offers its own values as options',
    },
  ])('gives $kind a box with its placeholder', ({ column }) => {
    expect(readKeys(column)).toStrictEqual([
      { column, placeholder: 'Any name' },
    ]);
  });

  it.each([
    { column: { ...NAME, dataType: 'number' } as const, kind: 'a number' },
    {
      column: {
        ...NAME,
        filterOptionsDescriptor: { kind: 'static', values: [] },
      } as const,
      kind: 'a column with options of its own',
    },
    { column: { ...NAME, isFilterable: false }, kind: 'a locked column' },
    { column: { ...NAME, key: 'other' } as never, kind: 'another column' },
  ])('gives $kind no box', ({ column }) => {
    expect(readKeys(column)).toStrictEqual([]);
  });
});
