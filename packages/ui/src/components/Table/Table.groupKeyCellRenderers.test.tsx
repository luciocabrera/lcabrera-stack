// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type {
  StandardSchemaV1,
  TableCellRenderer,
  TableColumn,
  TableGroupingState,
  TableGroupKeyValue,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { readTextWithoutRowCount } from '#ui/utils/tests/readTextWithoutRowCount.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type CellAt = { readonly columnKey: string; readonly rowIndex: number };

type GroupRowArgs = {
  readonly isSubtotal?: boolean;
  readonly levels: readonly (readonly [string, unknown])[];
};

type RenderGridArgs = {
  readonly cellRenderers?: readonly TableCellRenderer[];
  readonly columns?: TableColumn<Row>[];
  readonly groupDetailsPath?: string;
  readonly groupingState?: Partial<TableGroupingState>;
  readonly locale?: string;
  readonly rows?: readonly Row[];
};

type Row = Record<string, unknown>;

const GROUP_DETAILS_PATH = '/bookings/group';

const STATUS_LABELS: Readonly<Record<string, string>> = {
  cancelled: 'Cancelled',
  confirmed: 'Confirmed',
  no_show: 'No show',
};

const ANY_PARAMS: StandardSchemaV1 = {
  '~standard': {
    validate: (value) => ({ value }),
    vendor: 'test',
    version: 1,
  },
};

const StatusPill = ({ children }: { readonly children: ReactNode }) => (
  <span data-testid='status-pill'>{children}</span>
);

const STATUS_RENDERER: TableCellRenderer = {
  kind: 'status',
  params: ANY_PARAMS,
  render: ({ value }) =>
    typeof value === 'string' ? (
      <StatusPill>{STATUS_LABELS[value] ?? value}</StatusPill>
    ) : undefined,
};

const StatusCell = ({ status }: { readonly status: string }) => (
  <span data-testid='status-cell'>{STATUS_LABELS[status] ?? status}</span>
);

const STATUS_CELL_RENDERER: TableCellRenderer = {
  kind: 'statusCell',
  params: ANY_PARAMS,
  render: ({ value }) => <StatusCell status={String(value)} />,
};

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  {
    cell: { kind: 'status' },
    dataType: 'string',
    key: 'status',
    label: 'Status',
  },
  { dataType: 'string', key: 'region', label: 'Region' },
  { dataType: 'string', key: 'channel', label: 'Channel' },
];

const pathOf = (levels: GroupRowArgs['levels']) =>
  levels.map(([columnKey, value]): TableGroupKeyValue => ({
    columnKey,
    label: typeof value === 'string' ? value : '(empty)',
    value,
  }));

const summaryRowOf = (summary: TableGroupRowSummary): Row => ({
  [TABLE_GROUP_ROW_FIELD]: summary,
});

const groupRowOf = ({ isSubtotal = false, levels }: GroupRowArgs) =>
  summaryRowOf({ aggregates: [], count: 3, isSubtotal, path: pathOf(levels) });

const ROLLUP_ROWS: readonly Row[] = [
  groupRowOf({ isSubtotal: true, levels: [['status', 'confirmed']] }),
  groupRowOf({
    levels: [
      ['status', 'confirmed'],
      ['region', 'North'],
    ],
  }),
  groupRowOf({
    levels: [
      ['status', 'confirmed'],
      ['region', 'South'],
    ],
  }),
  groupRowOf({ isSubtotal: true, levels: [['status', 'no_show']] }),
  groupRowOf({
    levels: [
      ['status', 'no_show'],
      ['region', 'North'],
    ],
  }),
  groupRowOf({ isSubtotal: true, levels: [] }),
];

const NESTED_ROWS: readonly Row[] = [
  groupRowOf({
    levels: [
      ['status', 'confirmed'],
      ['region', 'North'],
    ],
  }),
  groupRowOf({
    levels: [
      ['status', 'confirmed'],
      ['region', 'South'],
    ],
  }),
  groupRowOf({
    levels: [
      ['status', 'no_show'],
      ['region', 'North'],
    ],
  }),
];

const DETAILED_ROWS: readonly Row[] = [
  groupRowOf({ levels: [['status', 'confirmed']] }),
  { id: 1, region: 'North', status: 'confirmed' },
  { id: 2, region: 'South', status: 'confirmed' },
  groupRowOf({ levels: [['status', 'no_show']] }),
  { id: 3, region: 'North', status: 'no_show' },
];

const FLAT_ROWS: readonly Row[] = [
  groupRowOf({ levels: [['status', 'confirmed']] }),
  groupRowOf({ levels: [['status', 'no_show']] }),
  groupRowOf({ levels: [['status', 'cancelled']] }),
  groupRowOf({ levels: [['status', null]] }),
];

const bodyRows = () =>
  screen.getAllByRole('row').filter((row) => row.closest('tbody') !== null);

const renderGrid = async ({
  cellRenderers = [STATUS_RENDERER],
  columns = COLUMNS,
  groupDetailsPath,
  groupingState = { keys: ['status', 'region'], mode: 'rollup' },
  locale,
  rows = ROLLUP_ROWS,
}: RenderGridArgs = {}) => {
  const dataPromise = Promise.resolve(rows);
  const element: ReactNode = (
    <AppProviders>
      <TableLayout<Row, readonly Row[]>
        cellRenderers={cellRenderers}
        columnsState={createEmptyColumnsState({ columns })}
        dataPromise={dataPromise}
        groupingState={groupingState}
        metaState={{
          persistenceKey: 'group-key-renderers',
          title: { plural: 'Bookings', singular: 'Booking' },
          ...(groupDetailsPath !== undefined && { groupDetailsPath }),
          ...(locale !== undefined && { locale }),
        }}
      />
    </AppProviders>
  );
  await act(async () => {
    renderGroupedTableRoute(element);
    await dataPromise;
  });
};

const groupRows = () => screen.getAllByTestId('table-group-header-row');

const keyCellOf = ({ columnKey, rowIndex }: CellAt) => {
  const row = groupRows()[rowIndex];

  if (row === undefined) throw new Error(`no group row ${rowIndex}`);

  const cell = within(row)
    .getAllByRole('gridcell')
    .find((node) => node.dataset.columnKey === columnKey);

  if (cell === undefined) throw new Error(`no ${columnKey} cell`);

  return cell;
};

const titleOf = (cell: HTMLElement) =>
  cell.querySelector('[title]')?.getAttribute('title');

afterEach(cleanup);

describe('a group row draws its key through the column cell renderer', () => {
  it('shows the label the renderer draws for each stored value', async () => {
    await renderGrid({ groupingState: { keys: ['status'] }, rows: FLAT_ROWS });

    expect(
      [0, 1, 2].map((index) =>
        readTextWithoutRowCount(
          keyCellOf({ columnKey: 'status', rowIndex: index }),
        ),
      ),
    ).toStrictEqual(['Confirmed', 'No show', 'Cancelled']);
    expect(
      within(keyCellOf({ columnKey: 'status', rowIndex: 1 })).getByTestId(
        'status-pill',
      ).textContent,
    ).toBe('No show');
  });

  it('keeps the label of a key the renderer hands back', async () => {
    await renderGrid({ groupingState: { keys: ['status'] }, rows: FLAT_ROWS });

    const cell = keyCellOf({ columnKey: 'status', rowIndex: 3 });

    expect(readTextWithoutRowCount(cell)).toBe('(empty)');
    expect(within(cell).queryByTestId('status-pill')).toBeNull();
  });

  it('draws the renderer on a subtotal row and keeps its total wording', async () => {
    await renderGrid();

    const cell = keyCellOf({ columnKey: 'status', rowIndex: 0 });

    expect(within(cell).getByTestId('status-pill').textContent).toBe(
      'Confirmed',
    );
    expect(readTextWithoutRowCount(cell)).toBe('Confirmed total');
    expect(titleOf(cell)).toBe('Confirmed total');
  });

  it('states only the level a subtotal totals as a total', async () => {
    await renderGrid({
      groupingState: { keys: ['status', 'region', 'channel'], mode: 'rollup' },
      rows: [
        groupRowOf({
          isSubtotal: true,
          levels: [
            ['status', 'confirmed'],
            ['region', 'North'],
          ],
        }),
      ],
    });

    const cell = keyCellOf({ columnKey: 'status', rowIndex: 0 });

    expect(readTextWithoutRowCount(cell)).toBe('Confirmed');
    expect(titleOf(cell)).toBe('Confirmed');
    expect(
      readTextWithoutRowCount(keyCellOf({ columnKey: 'region', rowIndex: 0 })),
    ).toBe('North total');
  });

  it('draws the renderer at an outer level of a leaf row', async () => {
    await renderGrid({
      groupingState: { keys: ['status', 'region'] },
      rows: NESTED_ROWS,
    });

    const cell = keyCellOf({ columnKey: 'status', rowIndex: 2 });

    expect(within(cell).getByTestId('status-pill').textContent).toBe('No show');
    expect(titleOf(cell)).toBe('No show');
    expect(
      readTextWithoutRowCount(keyCellOf({ columnKey: 'region', rowIndex: 2 })),
    ).toBe('North');
  });

  it('carries a repeated level as readable text, not markup', async () => {
    await renderGrid();

    const carried = within(
      keyCellOf({ columnKey: 'status', rowIndex: 2 }),
    ).getByTestId('table-group-key-carried');

    expect(carried.textContent).toBe('Confirmed');
    expect(carried.children).toHaveLength(0);
  });

  it('titles a drawn key with its readable text', async () => {
    await renderGrid({ groupingState: { keys: ['status'] }, rows: FLAT_ROWS });

    expect(titleOf(keyCellOf({ columnKey: 'status', rowIndex: 1 }))).toBe(
      'No show',
    );
  });

  it('links the innermost drawn key to its group rows', async () => {
    await renderGrid({
      groupDetailsPath: GROUP_DETAILS_PATH,
      groupingState: { keys: ['status'] },
      rows: FLAT_ROWS,
    });

    const link = within(
      keyCellOf({ columnKey: 'status', rowIndex: 0 }),
    ).getByTestId('table-group-details-link');

    expect(within(link).getByTestId('status-pill').textContent).toBe(
      'Confirmed',
    );
    expect(
      new URL(link.getAttribute('href') ?? '', 'http://table.test').pathname,
    ).toBe(GROUP_DETAILS_PATH);
  });

  it('folds the group from the disclosure beside a drawn key', async () => {
    await renderGrid({
      groupingState: { keys: ['status'] },
      rows: DETAILED_ROWS,
    });

    expect(bodyRows()).toHaveLength(5);

    await act(async () => {
      fireEvent.click(
        within(keyCellOf({ columnKey: 'status', rowIndex: 0 })).getByTestId(
          'table-group-disclosure',
        ),
      );
    });

    expect(bodyRows()).toHaveLength(3);
    expect(
      readTextWithoutRowCount(keyCellOf({ columnKey: 'status', rowIndex: 0 })),
    ).toBe('Confirmed');
  });

  it('keeps the period label of a key bucketed by a period', async () => {
    await renderGrid({
      columns: [
        ...COLUMNS,
        {
          cell: { kind: 'text', params: { weight: 'bold' } },
          dataType: 'date',
          key: 'booked_on',
          label: 'Booked on',
        },
      ],
      groupingState: { keys: ['booked_on'], periods: { booked_on: 'month' } },
      rows: [
        summaryRowOf({
          aggregates: [],
          count: 3,
          isSubtotal: false,
          path: [
            {
              columnKey: 'booked_on',
              label: '2026-03',
              value: '2026-03-01T00:00:00.000Z',
            },
          ],
        }),
      ],
    });

    expect(
      readTextWithoutRowCount(
        keyCellOf({ columnKey: 'booked_on', rowIndex: 0 }),
      ),
    ).toBe('March 2026');
  });

  it('prints the stored value on a column with no renderer', async () => {
    await renderGrid({
      columns: COLUMNS.map((column) =>
        column.key === 'status'
          ? { dataType: 'string', key: 'status', label: 'Status' }
          : column,
      ),
    });

    expect(
      readTextWithoutRowCount(keyCellOf({ columnKey: 'status', rowIndex: 0 })),
    ).toBe('confirmed total');
    expect(
      readTextWithoutRowCount(keyCellOf({ columnKey: 'region', rowIndex: 1 })),
    ).toBe('North');
    expect(titleOf(keyCellOf({ columnKey: 'region', rowIndex: 1 }))).toBe(
      'North',
    );
  });
});

type ComponentGridArgs = {
  readonly labels?: Readonly<Record<string, string>>;
  readonly renderer: TableCellRenderer;
};

const renderComponentGrid = ({ labels, renderer }: ComponentGridArgs) =>
  renderGrid({
    cellRenderers: [renderer],
    columns: COLUMNS.map((column) =>
      column.key === 'status'
        ? {
            ...column,
            cell: { kind: 'statusCell' },
            ...(labels !== undefined && {
              filterOptionsDescriptor: {
                kind: 'static',
                labels,
                values: Object.keys(labels),
              },
            }),
          }
        : column,
    ),
  });

const readableTextOf = () => ({
  carried: within(keyCellOf({ columnKey: 'status', rowIndex: 2 })).getByTestId(
    'table-group-key-carried',
  ).textContent,
  drawn: within(keyCellOf({ columnKey: 'status', rowIndex: 0 })).getByTestId(
    'status-cell',
  ).textContent,
  title: titleOf(keyCellOf({ columnKey: 'status', rowIndex: 0 })),
});

describe('the readable text of a key a component draws', () => {
  it('is the renderer’s own text first', async () => {
    await renderComponentGrid({
      labels: { confirmed: 'Confirmed (option)' },
      renderer: {
        ...STATUS_CELL_RENDERER,
        toText: ({ value }) => `${STATUS_LABELS[String(value)] ?? ''}`,
      },
    });

    expect(readableTextOf()).toStrictEqual({
      carried: 'Confirmed',
      drawn: 'Confirmed',
      title: 'Confirmed total',
    });
  });

  it('is the column’s static option label when the renderer has no text', async () => {
    await renderComponentGrid({
      labels: { confirmed: 'Booked' },
      renderer: STATUS_CELL_RENDERER,
    });

    expect(readableTextOf()).toStrictEqual({
      carried: 'Booked',
      drawn: 'Confirmed',
      title: 'Booked total',
    });
  });

  it('is the stored value when nothing names it', async () => {
    await renderComponentGrid({ renderer: STATUS_CELL_RENDERER });

    expect(readableTextOf()).toStrictEqual({
      carried: 'confirmed',
      drawn: 'Confirmed',
      title: 'confirmed total',
    });
  });
});

const DAY_ROWS: readonly Row[] = [
  ['2026-12-24', 'confirmed'],
  ['2026-12-25', 'no_show'],
].map(([day = '', status = '']) =>
  summaryRowOf({
    aggregates: [],
    count: 1,
    isSubtotal: false,
    path: [
      { columnKey: 'booked_on', label: day, value: `${day}T00:00:00.000Z` },
      { columnKey: 'status', label: status, value: status },
    ],
  }),
);

const renderDayGrid = (
  args: Pick<RenderGridArgs, 'groupDetailsPath' | 'locale'>,
) =>
  renderGrid({
    ...args,
    columns: [
      ...COLUMNS,
      { dataType: 'date', key: 'booked_on', label: 'Booked on' },
    ],
    groupingState: {
      keys: ['booked_on', 'status'],
      periods: { booked_on: 'day' },
    },
    rows: DAY_ROWS,
  });

const columnTextOf = (columnKey: string) =>
  [0, 1].map((rowIndex) =>
    readTextWithoutRowCount(keyCellOf({ columnKey, rowIndex })),
  );

describe('a group key bucketed by a period', () => {
  beforeEach(() => {
    vi.stubEnv('TZ', 'America/Los_Angeles');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    {
      days: ['Thursday 24 December 2026', 'Friday 25 December 2026'],
      locale: 'en-GB',
    },
    {
      days: [
        'jueves, 24 de diciembre de 2026',
        'viernes, 25 de diciembre de 2026',
      ],
      locale: 'es-ES',
    },
  ])(
    'shows each day in $locale on the day of its key, in key order',
    async ({ days, locale }) => {
      await renderDayGrid({ locale });

      expect(new Date('2026-12-25T00:00:00.000Z').getDate()).toBe(24);
      expect(columnTextOf('booked_on')).toStrictEqual(days);
      expect(columnTextOf('status')).toStrictEqual(['Confirmed', 'No show']);
    },
  );

  it('leaves a key with no period as it is, even when it reads as one', async () => {
    await renderGrid({
      columns: [
        ...COLUMNS,
        { dataType: 'string', key: 'constructor', label: 'Maker' },
      ],
      groupingState: { keys: ['constructor'] },
      locale: 'en-GB',
      rows: [groupRowOf({ levels: [['constructor', '2026-12']] })],
    });

    expect(
      readTextWithoutRowCount(
        keyCellOf({ columnKey: 'constructor', rowIndex: 0 }),
      ),
    ).toBe('2026-12');
  });

  it('drills into the group by its unchanged key and period', async () => {
    await renderDayGrid({
      groupDetailsPath: GROUP_DETAILS_PATH,
      locale: 'en-GB',
    });

    const href = within(keyCellOf({ columnKey: 'status', rowIndex: 1 }))
      .getByTestId('table-group-details-link')
      .getAttribute('href');

    expect(
      JSON.parse(
        new URL(href ?? '', 'http://table.test').searchParams.get('group') ??
          '{}',
      ),
    ).toStrictEqual({
      isSubtotal: false,
      keys: ['booked_on', 'status'],
      path: [
        { columnKey: 'booked_on', value: '2026-12-25T00:00:00.000Z' },
        { columnKey: 'status', value: 'no_show' },
      ],
      periods: { booked_on: 'day' },
    });
  });
});
