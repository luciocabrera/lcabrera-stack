import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { getQuickControls } from './getQuickControls.util';

type Guest = { readonly name: string };

const NAME: TableColumn<Guest> = { key: 'name', label: 'Name' };

const readKeys = (column: TableColumn<Guest>) =>
  getQuickControls({
    columns: [column],
    quickFilters: [{ columnKey: 'name', placeholder: 'Any name' }],
  });

describe('getQuickControls', () => {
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
      { column, control: 'search', placeholder: 'Any name' },
    ]);
  });

  it.each([
    { column: { ...NAME, dataType: 'number' } as const, kind: 'a number' },
    { column: { ...NAME, dataType: 'currency' } as const, kind: 'an amount' },
    { column: { ...NAME, isFilterable: false }, kind: 'a locked column' },
    { column: { ...NAME, key: 'other' } as never, kind: 'another column' },
  ])('gives $kind no control', ({ column }) => {
    expect(readKeys(column)).toStrictEqual([]);
  });

  it.each([
    {
      column: {
        ...NAME,
        filterOptionsDescriptor: { kind: 'static', values: [] },
      } as const,
      control: 'choice',
      kind: 'a column with options of its own',
    },
    {
      column: { ...NAME, dataType: 'boolean' } as const,
      control: 'choice',
      kind: 'a yes/no column',
    },
    {
      column: { ...NAME, dataType: 'date' } as const,
      control: 'dates',
      kind: 'a date column',
    },
  ])('gives $kind a $control control', ({ column, control }) => {
    expect(readKeys(column)).toStrictEqual([
      { column, control, placeholder: 'Any name' },
    ]);
  });
});
