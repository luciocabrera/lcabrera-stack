import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { resolveRowLabel } from './resolveRowLabel.util';

type Case = {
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
  ])('answers $name', ({ columns, expected, row }) => {
    expect(resolveRowLabel({ columns, row })).toBe(expected);
  });
});
