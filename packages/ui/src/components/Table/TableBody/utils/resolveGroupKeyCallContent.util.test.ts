import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableCellCallOutcome } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableCellRenderer,
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { TABLE_CELL_NEUTRAL_TONE } from '#ui/components/Table/cellRenderers/cellRenderers.constants';

import { resolveGroupKeyCallContent } from './resolveGroupKeyCallContent.util';

type Row = Record<string, unknown>;

const tone = () => TABLE_CELL_NEUTRAL_TONE;

const COLUMN: TableColumn<Row> = {
  dataType: 'string',
  key: 'status',
  label: 'Status',
};

const render = vi.fn<TableCellRenderer['render']>(({ value }) =>
  value === 'no_show' ? 'No show' : undefined,
);

const RESOLVED: TableCellCallOutcome = {
  kind: 'status',
  params: { size: 'sm' },
  renderer: {
    kind: 'status',
    params: {
      '~standard': {
        validate: (value) => ({ value }),
        vendor: 'test',
        version: 1,
      },
    },
    render,
  },
  status: 'resolved',
};

const SUMMARY: TableGroupRowSummary = {
  aggregates: [],
  count: 2,
  isSubtotal: false,
  path: [
    { columnKey: 'region', label: 'North', value: 'North' },
    { columnKey: 'status', label: 'no_show', value: 'no_show' },
  ],
};

const ROW: Row = { tableGroup: SUMMARY };

const resolve = ({
  columnKey = 'status',
  outcome = RESOLVED,
  summary = SUMMARY,
}: {
  readonly columnKey?: string;
  readonly outcome?: TableCellCallOutcome;
  readonly summary?: TableGroupRowSummary;
}) =>
  resolveGroupKeyCallContent({
    cellCall: { outcome, tone },
    col: COLUMN,
    columnKey,
    locale: 'en-US',
    row: ROW,
    summary,
  });

describe('resolveGroupKeyCallContent', () => {
  it('draws the key of this column through the call', () => {
    expect(resolve({})).toBe('No show');
  });

  it('hands the renderer the key value, the group row and the call arguments', () => {
    expect(resolve({})).toBe('No show');
    expect(render).toHaveBeenLastCalledWith({
      formatted: 'no_show',
      locale: 'en-US',
      params: { size: 'sm' },
      row: ROW,
      tone,
      value: 'no_show',
    });
  });

  it('answers nothing for a column the row does not group by', () => {
    expect(resolve({ columnKey: 'city' })).toBeUndefined();
  });

  it('answers nothing for a call that is not resolved', () => {
    expect(
      resolve({ outcome: { kind: 'status', status: 'unregistered' } }),
    ).toBeUndefined();
  });

  it('answers nothing when the renderer hands the value back', () => {
    expect(
      resolve({
        summary: {
          ...SUMMARY,
          path: [
            { columnKey: 'status', label: 'confirmed', value: 'confirmed' },
          ],
        },
      }),
    ).toBeUndefined();
  });

  it('runs the call on an empty key, since a group row is never a loading placeholder', () => {
    expect(
      resolve({
        summary: {
          ...SUMMARY,
          path: [{ columnKey: 'status', label: '(empty)', value: '' }],
        },
      }),
    ).toBeUndefined();
    expect(render).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '' }),
    );
  });
});
