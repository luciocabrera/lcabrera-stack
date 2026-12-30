import { describe, expect, it } from 'vite-plus/test';

import type { TableCardField, TableColumn } from '../Table.types';

import { resolveRowLabel } from './resolveRowLabel.util';

type Case = {
  readonly cardFields?: readonly TableCardField<Row>[];
  readonly columns: readonly TableColumn<Row>[];
  readonly expected: string;
  readonly name: string;
  readonly row: Row;
};

type Row = Record<string, unknown>;

const NAME: TableColumn<Row> = { key: 'name', label: 'Name' };

const PLACE: TableColumn<Row> = {
  compact: 'title',
  key: 'place',
  label: 'Place',
};

const ACTIONS: TableColumn<Row> = { key: 'actions', label: 'Actions' };

describe('resolveRowLabel', () => {
  it.each<Case>([
    {
      columns: [ACTIONS, NAME, PLACE],
      expected: 'Shed',
      name: 'the column that heads the card',
      row: { actions: 'x', name: 'Oak', place: 'Shed' },
    },
    {
      columns: [ACTIONS, NAME],
      expected: 'Oak',
      name: 'the first column otherwise, trimmed',
      row: { actions: 'x', name: ' Oak ' },
    },
    { columns: [NAME], expected: '7', name: 'a number', row: { name: 7 } },
    {
      columns: [NAME],
      expected: '',
      name: 'nothing for a value that is no text',
      row: { name: new Date(0) },
    },
    {
      columns: [ACTIONS],
      expected: '',
      name: 'nothing without a column that heads the card',
      row: {},
    },
    {
      columns: [
        NAME,
        { ...ACTIONS, rowLabel: ({ id }) => `No. ${String(id)}` },
      ],
      expected: 'No. 3',
      name: 'the name the app gives',
      row: { id: 3, name: 'Oak' },
    },
    {
      cardFields: [{ columnKey: 'name', place: 'title' }],
      columns: [NAME, PLACE],
      expected: 'Oak',
      name: 'the field the app puts at the head of the card',
      row: { name: 'Oak', place: 'Shed' },
    },
    {
      cardFields: [{ columnKey: 'name', render: () => 'Big oak' }],
      columns: [NAME, PLACE],
      expected: 'Oak',
      name: 'the value under a head with content of its own',
      row: { name: 'Oak', place: 'Shed' },
    },
    {
      cardFields: [{ id: 'both', label: 'Both', render: () => 'Oak, Shed' }],
      columns: [NAME, PLACE],
      expected: 'Shed',
      name: 'the column that would head the card when the head is no column',
      row: { name: 'Oak', place: 'Shed' },
    },
  ])('answers $name', ({ cardFields, columns, expected, row }) => {
    expect(resolveRowLabel({ cardFields, columns, row })).toBe(expected);
  });
});
