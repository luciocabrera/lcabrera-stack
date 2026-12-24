import { describe, expect, it, vi } from 'vite-plus/test';

import type { TableCellCallOutcome } from '#ui/components/Table/cellRenderers/cellRenderers.types';
import type {
  TableCellRenderer,
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { TABLE_CELL_NEUTRAL_TONE } from '#ui/components/Table/cellRenderers/cellRenderers.constants';

import { resolveGroupKeyDrawing } from './resolveGroupKeyDrawing.util';

type ResolveArgs = {
  readonly col?: TableColumn<Row>;
  readonly columnKey?: string;
  readonly outcome?: TableCellCallOutcome;
  readonly summary?: TableGroupRowSummary;
};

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

const toText = vi.fn<NonNullable<TableCellRenderer['toText']>>(
  ({ value }) => `text of ${String(value)}`,
);

const ANY_PARAMS: TableCellRenderer['params'] = {
  '~standard': {
    validate: (value) => ({ value }),
    vendor: 'test',
    version: 1,
  },
};

const RESOLVED: TableCellCallOutcome = {
  kind: 'status',
  params: { size: 'sm' },
  renderer: { kind: 'status', params: ANY_PARAMS, render },
  status: 'resolved',
};

const WITH_TEXT: TableCellCallOutcome = {
  ...RESOLVED,
  renderer: { kind: 'status', params: ANY_PARAMS, render, toText },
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
  col = COLUMN,
  columnKey = 'status',
  outcome = RESOLVED,
  summary = SUMMARY,
}: ResolveArgs) =>
  resolveGroupKeyDrawing({
    cellCall: { outcome, tone },
    col,
    columnKey,
    locale: 'en-US',
    row: ROW,
    summary,
  });

describe('resolveGroupKeyDrawing', () => {
  it('draws the key of this column through the call', () => {
    expect(resolve({})).toStrictEqual({
      content: 'No show',
      optionLabel: undefined,
      text: undefined,
    });
  });

  it('hands the renderer the key value, the group row and the call arguments', () => {
    expect(resolve({})?.content).toBe('No show');
    expect(render).toHaveBeenLastCalledWith({
      formatted: 'no_show',
      locale: 'en-US',
      params: { size: 'sm' },
      row: ROW,
      tone,
      value: 'no_show',
    });
  });

  it('reads the renderer’s own text for the key', () => {
    expect(resolve({ outcome: WITH_TEXT })?.text).toBe('text of no_show');
    expect(toText).toHaveBeenLastCalledWith({
      formatted: 'no_show',
      locale: 'en-US',
      params: { size: 'sm' },
      row: ROW,
      value: 'no_show',
    });
  });

  it('reads the static option label the column declares for the key', () => {
    expect(
      resolve({
        col: {
          ...COLUMN,
          filterOptionsDescriptor: {
            kind: 'static',
            labels: { no_show: 'No show' },
            values: ['no_show'],
          },
        },
      })?.optionLabel,
    ).toBe('No show');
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
        outcome: WITH_TEXT,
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
