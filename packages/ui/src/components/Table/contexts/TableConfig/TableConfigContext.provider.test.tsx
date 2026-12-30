// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import type {
  ColumnSizingState,
  SortingState,
  TableColumn,
} from '#ui/components/Table/Table.types';

import {
  useGetColumns,
  useGetColumnSizing,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetColumnsSorting } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { useColumnsStore } from '#ui/components/Table/contexts/TableConfig/columns/useColumnsStore.hook';
import { useGetTableDrawersSyncNonce } from '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableDrawersSyncNonce.hook';
import { useGetTableIsTableSettingsOpen } from '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableIsTableSettingsOpen.hook';
import { useGetTableData } from '#ui/components/Table/contexts/TableData/data/selectors';
import { TableDataProvider } from '#ui/components/Table/contexts/TableData/TableDataContext.provider';

import type { TableConfigProviderProps } from './TableConfigContext.types';

import { useGetTableGroupingKeys } from './grouping/selectors';
import { useMetaStore } from './meta/useMetaStore.hook';
import { TableConfigProvider } from './TableConfigContext.provider';
import { useTableConfigContextValue } from './useTableConfigContextValue.hook';

type HarnessProps = {
  readonly columnsState?: TableConfigProviderProps<TestRow>['columnsState'];
  readonly groupingState?: TableConfigProviderProps<TestRow>['groupingState'];
  readonly initialSorting?: TableConfigProviderProps<TestRow>['initialSorting'];
  readonly metaState?: TableConfigProviderProps<TestRow>['metaState'];
  readonly revalidation: number;
};

type TestRow = {
  readonly city?: string;
  readonly id: number;
  readonly name: string;
};

const mounts = { config: 0, data: 0 };

const ConfigMountCounter = () => {
  useEffect(() => {
    mounts.config += 1;
  }, []);

  return <span data-testid='config-mount' />;
};

const DataMountCounter = () => {
  useEffect(() => {
    mounts.data += 1;
  }, []);

  return <span data-testid='data-mount' />;
};

const ID_COLUMN: TableColumn<TestRow> = { key: 'id', label: 'ID' };
const NAME_COLUMN: TableColumn<TestRow> = { key: 'name', label: 'Name' };
const CITY_COLUMN: TableColumn<TestRow> = { key: 'city', label: 'City' };
const DEFAULT_COLUMNS_STATE = { columns: [ID_COLUMN] };
const GROUPING_ORDER_STATUS = { keys: ['order_status'] };
const ID_SORTING: SortingState<TestRow> = [
  { columnKey: 'id', direction: 'desc' },
];
const NAME_SORTING: SortingState<TestRow> = [
  { columnKey: 'name', direction: 'asc' },
];
const META_STATE = { persistenceKey: 'orders' };

const Probe = () => {
  const { columnsStore, groupingStore, metaStore } =
    useTableConfigContextValue<TestRow>();
  const groupingKeys = useGetTableGroupingKeys();
  const columns = useGetColumns<TestRow>();
  const columnSizing = useGetColumnSizing<TestRow>();
  const sorting = useGetColumnsSorting<TestRow>();
  const effectiveColumnKeys = useColumnsStore<string, TestRow>((state) =>
    state.effectiveColumns.map((column) => String(column.key)).join(','),
  );
  const idSortDirection = useColumnsStore<string, TestRow>(
    (state) => state.normalizedColumns.id?.sortDirection ?? '',
  );
  const data = useGetTableData<TestRow>();
  const drawersSyncNonce = useGetTableDrawersSyncNonce();
  const isTableSettingsOpen = useGetTableIsTableSettingsOpen();
  const isDefaultSortingActive = useMetaStore(
    (state) => state.isDefaultSortingActive,
  );

  const handleRegroup = () => {
    groupingStore.set({ keys: ['priority'] });
  };

  const handleResize = () => {
    columnsStore.set({
      columnSizing: { id: 180 } as ColumnSizingState<TestRow>,
    });
  };

  const handlePaintAxis = () => {
    const state = columnsStore.get();
    const painted = {
      key: 'sum_c0',
      label: 'Pending',
    } as unknown as TableColumn<TestRow>;

    columnsStore.set({
      columnAxisEmitted: [
        {
          alias: 'sum_c0',
          axis: { value: 'Pending' },
          columnKey: 'name',
          fn: 'sum',
        },
      ],
      effectiveColumns: [...state.effectiveColumns, painted],
    });
  };

  const handleOpenSettings = () => {
    const meta = metaStore.get();
    metaStore.set({
      drawersSyncNonce: (meta.drawersSyncNonce ?? 0) + 1,
      isTableSettingsOpen: true,
    });
  };

  return (
    <>
      <button onClick={handleRegroup} type='button'>
        regroup
      </button>
      <button onClick={handleResize} type='button'>
        resize
      </button>
      <button onClick={handlePaintAxis} type='button'>
        paint-axis
      </button>
      <button onClick={handleOpenSettings} type='button'>
        open-settings
      </button>
      <output data-testid='grouping'>{groupingKeys.join(',')}</output>
      <output data-testid='columns'>
        {columns.map((column) => column.key).join(',')}
      </output>
      <output data-testid='effective-columns'>{effectiveColumnKeys}</output>
      <output data-testid='id-sort-dir'>{idSortDirection}</output>
      <output data-testid='sizing'>{JSON.stringify(columnSizing)}</output>
      <output data-testid='sorting'>
        {sorting
          .map((entry) => `${String(entry.columnKey)}:${entry.direction ?? ''}`)
          .join(',')}
      </output>
      <output data-testid='starting-order'>
        {String(isDefaultSortingActive)}
      </output>
      <output data-testid='nonce'>{String(drawersSyncNonce)}</output>
      <output data-testid='settings-open'>{String(isTableSettingsOpen)}</output>
      <output data-testid='data'>{data.map((row) => row.id).join(',')}</output>
    </>
  );
};

const Harness = ({
  columnsState = DEFAULT_COLUMNS_STATE,
  groupingState,
  initialSorting,
  metaState = META_STATE,
  revalidation,
}: HarnessProps) => (
  <TableConfigProvider<TestRow>
    columnsState={columnsState}
    groupingState={groupingState}
    initialSorting={initialSorting}
    metaState={metaState}
  >
    <ConfigMountCounter />
    <TableDataProvider<TestRow>
      dataState={{ data: [{ id: revalidation, name: 'row' }] }}
      key={revalidation}
    >
      <DataMountCounter />
      <Probe />
    </TableDataProvider>
  </TableConfigProvider>
);

const readProbe = (testId: string) => screen.getByTestId(testId).textContent;

const SIZED_COLUMNS_STATE = {
  columns: [ID_COLUMN],
  columnSizing: { id: 120 } as ColumnSizingState<TestRow>,
};

const WIDER_COLUMNS_STATE = { columns: [ID_COLUMN, NAME_COLUMN] };
const AXIS_GROUPING = { columnAxis: 'name', keys: ['id'] };
const AXIS_COLUMNS = { columns: [ID_COLUMN, NAME_COLUMN] };

const paintAxisThenRerender = (
  columnsState: TableConfigProviderProps<TestRow>['columnsState'],
) => {
  const { rerender } = render(
    <Harness
      columnsState={AXIS_COLUMNS}
      groupingState={AXIS_GROUPING}
      revalidation={1}
    />,
  );

  fireEvent.click(screen.getByText('paint-axis'));
  expect(readProbe('effective-columns')).toContain('sum_c0');

  rerender(
    <Harness
      columnsState={columnsState}
      groupingState={AXIS_GROUPING}
      revalidation={1}
    />,
  );
};

describe('TableConfigProvider', () => {
  beforeEach(() => {
    mounts.config = 0;
    mounts.data = 0;
  });

  afterEach(cleanup);

  it('seeds the grouping store from the keys the loader applied', () => {
    render(<Harness groupingState={GROUPING_ORDER_STATUS} revalidation={1} />);

    expect(readProbe('grouping')).toBe('order_status');
  });

  it('defaults the grouping store to ungrouped when the loader applied none', () => {
    render(<Harness revalidation={1} />);

    expect(readProbe('grouping')).toBe('');
  });

  it('keeps grouping across a data revalidation that re-creates the data context', () => {
    const { rerender } = render(
      <Harness groupingState={GROUPING_ORDER_STATUS} revalidation={1} />,
    );

    fireEvent.click(screen.getByText('regroup'));

    expect(readProbe('grouping')).toBe('priority');
    expect(readProbe('data')).toBe('1');

    rerender(
      <Harness groupingState={GROUPING_ORDER_STATUS} revalidation={2} />,
    );

    expect(mounts.data).toBe(2);
    expect(mounts.config).toBe(1);
    expect(readProbe('data')).toBe('2');
    expect(readProbe('grouping')).toBe('priority');

    rerender(
      <Harness
        columnsState={WIDER_COLUMNS_STATE}
        groupingState={GROUPING_ORDER_STATUS}
        revalidation={2}
      />,
    );

    expect(readProbe('columns')).toBe('id,name');
    expect(readProbe('grouping')).toBe('priority');
  });

  it('seeds the sort from the initial sorting when the columns state carries none', () => {
    render(
      <Harness
        initialSorting={[{ columnKey: 'id', direction: 'desc' }]}
        revalidation={1}
      />,
    );

    expect(readProbe('sorting')).toBe('id:desc');
    expect(readProbe('id-sort-dir')).toBe('desc');
  });

  it.each([
    {
      flag: 'true',
      initialSorting: ID_SORTING,
      sorting: undefined,
      state: 'only an initial sorting',
    },
    {
      flag: 'undefined',
      initialSorting: [],
      sorting: undefined,
      state: 'an empty initial sorting',
    },
    {
      flag: 'undefined',
      initialSorting: ID_SORTING,
      sorting: NAME_SORTING,
      state: 'a sort in the columns state',
    },
    {
      flag: 'undefined',
      initialSorting: ID_SORTING,
      sorting: [],
      state: 'a cleared sort in the columns state',
    },
  ])('has $flag as the starting-order flag for $state', (row) => {
    const { flag, initialSorting, sorting } = row;

    render(
      <Harness
        columnsState={{ columns: [ID_COLUMN, NAME_COLUMN], sorting }}
        initialSorting={initialSorting}
        revalidation={1}
      />,
    );

    expect(readProbe('starting-order')).toBe(flag);
  });

  it('keeps the columns state’s sort over the initial sorting from the first render', () => {
    const markup = renderToStaticMarkup(
      <Harness
        columnsState={{
          columns: [ID_COLUMN, NAME_COLUMN],
          sorting: [{ columnKey: 'name', direction: 'asc' }],
        }}
        initialSorting={[{ columnKey: 'id', direction: 'desc' }]}
        revalidation={1}
      />,
    );

    expect(markup).toContain('<output data-testid="sorting">name:asc</output>');
  });

  it('applies a later sorting snapshot without wiping a painted column axis', () => {
    paintAxisThenRerender({
      columns: [ID_COLUMN, NAME_COLUMN],
      sorting: [{ columnKey: 'id', direction: 'asc' }],
    });

    expect(readProbe('sorting')).toBe('id:asc');
    expect(readProbe('id-sort-dir')).toBe('asc');
    expect(readProbe('effective-columns')).toContain('sum_c0');
    expect(readProbe('columns')).toBe('id,name');
  });

  it('replaces declared columns under an axis without dropping the painted measure', () => {
    paintAxisThenRerender({
      columns: [ID_COLUMN, NAME_COLUMN, CITY_COLUMN],
    });

    expect(readProbe('columns')).toBe('id,name,city');
    expect(readProbe('effective-columns')).toContain('sum_c0');
  });

  it('replaces columns when the incoming columns snapshot identity changes', () => {
    const { rerender } = render(
      <Harness columnsState={{ columns: [ID_COLUMN] }} revalidation={1} />,
    );

    expect(readProbe('columns')).toBe('id');

    rerender(<Harness columnsState={WIDER_COLUMNS_STATE} revalidation={1} />);

    expect(mounts.config).toBe(1);
    expect(readProbe('columns')).toBe('id,name');
  });

  it('keeps column sizing across later snapshots that omit or empty the layout', () => {
    const { rerender } = render(
      <Harness columnsState={SIZED_COLUMNS_STATE} revalidation={1} />,
    );

    fireEvent.click(screen.getByText('resize'));
    expect(readProbe('sizing')).toBe('{"id":180}');

    rerender(<Harness columnsState={WIDER_COLUMNS_STATE} revalidation={1} />);

    expect(mounts.config).toBe(1);
    expect(readProbe('columns')).toBe('id,name');
    expect(readProbe('sizing')).toBe('{"id":180}');

    rerender(
      <Harness
        columnsState={{
          columnOrder: [],
          columnPinning: { left: [], right: [] },
          columns: [ID_COLUMN, NAME_COLUMN],
          columnSizing: {} as ColumnSizingState<TestRow>,
          columnVisibility: new Set(),
        }}
        metaState={{
          isColumnLayoutTransient: true,
          persistenceKey: 'orders',
        }}
        revalidation={1}
      />,
    );

    expect(readProbe('sizing')).toBe('{"id":180}');
  });

  it('keeps drawer chrome when a later meta snapshot omits it', () => {
    const { rerender } = render(<Harness revalidation={1} />);

    fireEvent.click(screen.getByText('open-settings'));
    expect(readProbe('settings-open')).toBe('true');
    expect(readProbe('nonce')).toBe('1');

    rerender(
      <Harness metaState={{ persistenceKey: 'other' }} revalidation={1} />,
    );

    expect(mounts.config).toBe(1);
    expect(readProbe('settings-open')).toBe('true');
    expect(readProbe('nonce')).toBe('1');
  });

  it('replaces grouping when the incoming grouping snapshot identity changes', () => {
    const { rerender } = render(
      <Harness groupingState={{ keys: ['order_status'] }} revalidation={1} />,
    );

    fireEvent.click(screen.getByText('regroup'));
    expect(readProbe('grouping')).toBe('priority');

    rerender(
      <Harness groupingState={{ keys: ['customer'] }} revalidation={1} />,
    );

    expect(mounts.config).toBe(1);
    expect(readProbe('grouping')).toBe('customer');
  });

  it('re-derives the columns from a later meta snapshot without a new columns snapshot', () => {
    const { rerender } = render(<Harness revalidation={1} />);

    expect(readProbe('effective-columns')).toBe('id');

    rerender(
      <Harness
        metaState={{ ...META_STATE, crud: { read: true } }}
        revalidation={1}
      />,
    );

    expect(readProbe('effective-columns')).toBe('id,actions');
  });

  it('re-derives the columns from a later grouping snapshot without a new columns snapshot', () => {
    const { rerender } = render(
      <Harness columnsState={WIDER_COLUMNS_STATE} revalidation={1} />,
    );
    const ungrouped = readProbe('effective-columns');

    rerender(
      <Harness
        columnsState={WIDER_COLUMNS_STATE}
        groupingState={{ keys: ['name'] }}
        revalidation={1}
      />,
    );

    expect(readProbe('effective-columns')).not.toBe(ungrouped);
  });
});
