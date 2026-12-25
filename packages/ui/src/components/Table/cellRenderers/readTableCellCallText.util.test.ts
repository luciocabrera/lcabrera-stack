import { describe, expect, it, vi } from 'vite-plus/test';

import type {
  TableCellRenderer,
  TableColumn,
} from '#ui/components/Table/Table.types';

import type { TableCellCallOutcome } from './cellRenderers.types';

import { readTableCellCallText } from './readTableCellCallText.util';

type Row = { readonly status: string };

const COLUMN: TableColumn<Row> = {
  dataType: 'string',
  key: 'status',
  label: 'Status',
};

const ROW: Row = { status: 'no_show' };

const toText = vi.fn<NonNullable<TableCellRenderer['toText']>>(() => 'No show');

const RENDERER: TableCellRenderer = {
  kind: 'status',
  params: {
    '~standard': {
      validate: (value) => ({ value }),
      vendor: 'test',
      version: 1,
    },
  },
  render: () => 'drawn',
};

const read = (outcome: TableCellCallOutcome | undefined) =>
  readTableCellCallText({
    col: COLUMN,
    locale: 'en-US',
    outcome,
    row: ROW,
    value: 'no_show',
  });

describe('readTableCellCallText', () => {
  it('reads the renderer’s own text with the call arguments', () => {
    expect(
      read({
        kind: 'status',
        params: { size: 'sm' },
        renderer: { ...RENDERER, toText },
        status: 'resolved',
      }),
    ).toBe('No show');
    expect(toText).toHaveBeenCalledWith({
      formatted: 'no_show',
      locale: 'en-US',
      params: { size: 'sm' },
      row: ROW,
      value: 'no_show',
    });
  });

  it('answers nothing for a renderer with no text of its own', () => {
    expect(
      read({
        kind: 'status',
        params: {},
        renderer: RENDERER,
        status: 'resolved',
      }),
    ).toBeUndefined();
  });

  it.each([
    { outcome: undefined },
    { outcome: { kind: 'status', status: 'unregistered' } as const },
    { outcome: { issues: [], kind: 'status', status: 'invalid' } as const },
  ])('answers nothing for $outcome', ({ outcome }) => {
    expect(read(outcome)).toBeUndefined();
  });
});
