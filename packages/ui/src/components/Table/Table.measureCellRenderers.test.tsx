// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  StandardSchemaV1,
  TableAggregateFn,
  TableCellRenderer,
  TableColumn,
  TableGroupingState,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type Aggregate = TableGroupRowSummary['aggregates'][number];

type GroupRowArgs = {
  readonly aggregates: readonly Aggregate[];
  readonly isSubtotal?: boolean;
  readonly status?: string;
};

type RenderGridArgs = {
  readonly fns: readonly TableAggregateFn[];
  readonly groupingState?: Partial<TableGroupingState>;
  readonly paid?: Partial<TableColumn<Row>>;
  readonly render?: TableCellRenderer['render'];
  readonly rows: readonly Row[];
};

type Row = Record<string, unknown>;

const ANY_PARAMS: StandardSchemaV1 = {
  '~standard': {
    validate: (value) => ({ value }),
    vendor: 'test',
    version: 1,
  },
};

const drawEuros: TableCellRenderer['render'] = ({ value }) =>
  typeof value === 'number' ? (
    <b data-testid='euros'>{`€ ${(value / 100).toFixed(2)}`}</b>
  ) : undefined;

const groupRowOf = ({
  aggregates,
  isSubtotal = false,
  status,
}: GroupRowArgs): Row => ({
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates,
    count: 3,
    isSubtotal,
    path:
      status === undefined
        ? []
        : [{ columnKey: 'status', label: status, value: status }],
  } satisfies TableGroupRowSummary,
});

const paidOf = ({
  fn,
  value,
}: {
  readonly fn: TableAggregateFn;
  readonly value: unknown;
}): Aggregate => ({ columnKey: 'paid', fn, value });

const renderGrid = async ({
  fns,
  groupingState,
  paid = {},
  render = drawEuros,
  rows,
}: RenderGridArgs) => {
  const dataPromise = Promise.resolve(rows);
  const columns: TableColumn<Row>[] = [
    { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
    { dataType: 'string', key: 'status', label: 'Status' },
    {
      cell: { kind: 'euros' },
      dataType: 'number',
      key: 'paid',
      label: 'Paid',
      ...paid,
    },
  ];
  const element: ReactNode = (
    <AppProviders>
      <TableLayout<Row, readonly Row[]>
        cellRenderers={[{ kind: 'euros', params: ANY_PARAMS, render }]}
        columnsState={createEmptyColumnsState({ columns })}
        dataPromise={dataPromise}
        groupingState={{
          aggregates: fns.map((fn) => ({ columnKey: 'paid', fn })),
          keys: ['status'],
          ...groupingState,
        }}
        metaState={{
          locale: 'en-US',
          persistenceKey: 'measure-renderers',
          title: { plural: 'Bookings', singular: 'Booking' },
        }}
      />
    </AppProviders>
  );

  await act(async () => {
    renderGroupedTableRoute(element);
    await dataPromise;
  });
};

const cellOf = ({
  columnKey,
  rowIndex = 0,
}: {
  readonly columnKey: string;
  readonly rowIndex?: number;
}) => {
  const row = screen.getAllByTestId('table-group-header-row')[rowIndex];

  if (row === undefined) throw new Error(`no group row ${String(rowIndex)}`);

  const cell = within(row)
    .getAllByRole('gridcell')
    .find((node) => node.dataset.columnKey === columnKey);

  if (cell === undefined) throw new Error(`no ${columnKey} cell`);

  return cell;
};

afterEach(cleanup);

describe('a measure is drawn by its column cell renderer', () => {
  it.each(['avg', 'max', 'min', 'sum'] as const)(
    'draws %s through the renderer',
    async (fn) => {
      await renderGrid({
        fns: [fn],
        rows: [
          groupRowOf({
            aggregates: [paidOf({ fn, value: '440800' })],
            status: 'open',
          }),
        ],
      });

      expect(
        within(cellOf({ columnKey: `paid:${fn}` })).getByTestId('euros')
          .textContent,
      ).toBe('€ 4408.00');
    },
  );

  it.each(['count', 'countDistinct'] as const)(
    'keeps %s a plain number',
    async (fn) => {
      await renderGrid({
        fns: [fn],
        rows: [
          groupRowOf({
            aggregates: [paidOf({ fn, value: 1200 })],
            status: 'open',
          }),
        ],
      });

      expect(cellOf({ columnKey: `paid:${fn}` }).textContent).toBe('1,200');
      expect(screen.queryByTestId('euros')).toBeNull();
    },
  );

  it('draws a subtotal and the grand total the same way', async () => {
    await renderGrid({
      fns: ['sum'],
      groupingState: { mode: 'rollup' },
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: '100' })],
          isSubtotal: true,
          status: 'open',
        }),
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: '250' })],
          isSubtotal: true,
        }),
      ],
    });

    expect(
      [0, 1].map(
        (rowIndex) => cellOf({ columnKey: 'paid:sum', rowIndex }).textContent,
      ),
    ).toStrictEqual(['€ 1.00', '€ 2.50']);
  });

  it('keeps the plain text where the renderer returns undefined', async () => {
    await renderGrid({
      fns: ['sum'],
      render: () => undefined,
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: '440800' })],
          status: 'open',
        }),
      ],
    });

    expect(cellOf({ columnKey: 'paid:sum' }).textContent).toBe('440,800');
  });

  it('draws nothing where the renderer returns null', async () => {
    await renderGrid({
      fns: ['sum'],
      render: () => null,
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: '440800' })],
          status: 'open',
        }),
      ],
    });

    expect(cellOf({ columnKey: 'paid:sum' }).textContent).toBe('');
  });

  it('hands the renderer a value that is not a number as it came', async () => {
    const render = vi.fn(() => 'drawn');

    await renderGrid({
      fns: ['max'],
      paid: { dataType: 'string' },
      render,
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'max', value: '007' })],
          status: 'open',
        }),
      ],
    });

    expect(render).toHaveBeenCalledWith(
      expect.objectContaining({ value: '007' }),
    );
  });

  it('hands over an empty measure of a number column as it came', async () => {
    const render = vi.fn(() => 'none');

    await renderGrid({
      fns: ['sum'],
      render,
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: null })],
          status: 'open',
        }),
      ],
    });

    expect(render).toHaveBeenCalledWith(
      expect.objectContaining({ value: null }),
    );
  });

  it('does not call the renderer where the row has no such measure', async () => {
    const render = vi.fn(() => 'drawn');

    await renderGrid({
      fns: ['sum'],
      render,
      rows: [groupRowOf({ aggregates: [], status: 'open' })],
    });

    expect(render).not.toHaveBeenCalled();
    expect(
      within(cellOf({ columnKey: 'paid:sum' })).getByTestId(
        'table-group-aggregate-absent',
      ),
    ).toBeTruthy();
  });

  it('writes a measure in the currency its column names', async () => {
    await renderGrid({
      fns: ['sum'],
      paid: {
        cell: undefined,
        dataType: 'currency',
        format: { currency: { currency: 'EUR', locale: 'en-US' } },
      },
      rows: [
        groupRowOf({
          aggregates: [paidOf({ fn: 'sum', value: '4408' })],
          status: 'open',
        }),
      ],
    });

    expect(cellOf({ columnKey: 'paid:sum' }).textContent).toMatch(
      /^€\s4,408\.00$/u,
    );
  });
});
