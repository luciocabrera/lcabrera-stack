import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  TableCellRenderer,
  TableColumn,
} from '#ui/components/Table/Table.types';

import { TABLE_CELL_NEUTRAL_TONE } from '#ui/components/Table/cellRenderers/cellRenderers.constants';

import { renderMeasureCellCall } from './renderMeasureCellCall.util';

type DrawArgs = {
  readonly columnKey?: string;
  readonly dataType: TableColumn<Row>['dataType'];
  readonly value: unknown;
};

type Row = Record<string, unknown>;

const render = vi.fn<TableCellRenderer['render']>(() => 'drawn');

const draw = ({ columnKey = 'paid:max', dataType, value }: DrawArgs) =>
  renderMeasureCellCall<Row>({
    cellCall: {
      outcome: {
        kind: 'any',
        params: undefined,
        renderer: {
          kind: 'any',
          params: {
            '~standard': {
              validate: (params) => ({ value: params }),
              vendor: 'test',
              version: 1,
            },
          },
          render,
        },
        status: 'resolved',
      },
      tone: () => TABLE_CELL_NEUTRAL_TONE,
    },
    col: { dataType, key: 'paid', label: 'Max' },
    columnKey,
    locale: 'en-US',
    row: {},
    summary: {
      aggregates: [{ columnKey: 'paid', fn: 'max', value }],
      count: 2,
      isSubtotal: false,
      path: [],
    },
  });

beforeEach(() => {
  render.mockClear();
});

describe('renderMeasureCellCall', () => {
  it('runs no renderer when the row has no aggregate for the column', () => {
    expect(
      draw({ columnKey: 'due:max', dataType: 'number', value: '12' }),
    ).toBeUndefined();
    expect(render).not.toHaveBeenCalled();
  });

  it.each([
    {
      dataType: 'number',
      expected: 440_800,
      name: 'a number for the digits of a numeric column',
      value: '440800',
    },
    {
      dataType: 'number',
      expected: 'n/a',
      name: 'the value itself when a numeric column holds no number',
      value: 'n/a',
    },
    {
      dataType: 'string',
      expected: '0042',
      name: 'the digits unchanged in a text column',
      value: '0042',
    },
  ] as const)('hands the renderer $name', ({ dataType, expected, value }) => {
    expect(draw({ dataType, value })).toBe('drawn');
    expect(render).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ value: expected }),
    );
  });
});
