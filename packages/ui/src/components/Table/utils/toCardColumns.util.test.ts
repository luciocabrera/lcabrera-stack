import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { toCardColumns } from './toCardColumns.util';

type Row = {
  readonly id: string;
  readonly name: string;
  readonly notes: string;
};

const ID: TableColumn<Row> = { key: 'id', label: 'Id' };

const NAME: TableColumn<Row> = { compact: 'title', key: 'name', label: 'Name' };

const NOTES: TableColumn<Row> = {
  cell: { kind: 'short' },
  dataType: 'string',
  format: { number: { useGrouping: false } },
  key: 'notes',
  label: 'Notes',
  render: ({ notes }) => notes.slice(0, 3),
};

const ACTIONS: TableColumn<Row> = {
  compact: 'full',
  key: 'actions',
  label: 'Actions',
};

const renderId = ({ id }: Row) => id;

const COLUMNS = [ID, NAME, NOTES, ACTIONS];

describe('toCardColumns', () => {
  it('orders the named columns, hides the others and keeps the actions', () => {
    expect(
      toCardColumns({
        cardFields: [
          { columnKey: 'notes', label: 'Remarks', place: 'title' },
          { columnKey: 'name' },
        ],
        columns: COLUMNS,
      }),
    ).toStrictEqual([
      { ...NOTES, compact: 'title', label: 'Remarks' },
      { ...NAME, compact: 'field' },
      { ...ID, compact: 'hidden' },
      ACTIONS,
    ]);
  });

  it('keeps the measures of a grouped table, which an app cannot name', () => {
    const total: TableColumn<Row> = {
      key: 'notes',
      label: 'Count of notes',
      measure: { fn: 'count' },
    };

    expect(
      toCardColumns({
        cardFields: [{ columnKey: 'name' }],
        columns: [NAME, total],
      }),
    ).toStrictEqual([{ ...NAME, compact: 'field' }, total]);
  });

  it('gives a column with content of its own a cell beside the column', () => {
    const cell = { kind: 'full' };
    const [own, ...rest] = toCardColumns({
      cardFields: [{ cell, columnKey: 'notes', place: 'full' }],
      columns: [NOTES],
    });

    expect(own).toStrictEqual({
      cell,
      compact: 'full',
      dataType: 'string',
      format: NOTES.format,
      isCardOnly: true,
      key: 'card:0:notes',
      label: 'Notes',
      render: undefined,
      valueKey: 'notes',
    });
    expect(rest).toStrictEqual([{ ...NOTES, compact: 'hidden' }]);
  });

  it('gives a field that is no column a cell without a value', () => {
    expect(
      toCardColumns({
        cardFields: [
          { columnKey: 'name' },
          { id: 'both', label: 'Both', render: renderId },
        ],
        columns: [NAME],
      }),
    ).toStrictEqual([
      { ...NAME, compact: 'field' },
      {
        cell: undefined,
        compact: 'field',
        isCardOnly: true,
        key: 'card:1:both',
        label: 'Both',
        render: renderId,
      },
    ]);
  });

  it.each([{}, { render: () => 'x' }])(
    'leaves out a field of a column the table does not draw: %o',
    (content) => {
      expect(
        toCardColumns({
          cardFields: [{ columnKey: 'name', ...content }],
          columns: [ID],
        }),
      ).toStrictEqual([{ ...ID, compact: 'hidden' }]);
    },
  );
});
