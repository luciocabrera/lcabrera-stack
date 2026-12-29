// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  TableColumnAggregate,
  TableSortMode,
} from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';

import { useSetColumnSorting } from './useSetColumnSorting.hook';

type Row = {
  readonly priority: string;
  readonly status: string;
  readonly total_amount: number;
};

const {
  mockColumnsStore,
  mockMetaStore,
  mockPersistTableState,
  mockUsePersistTableStateAction,
  mockUseTableConfigContextValue,
  mockUseTableDataContextValue,
  setAggregates,
  setColumnsState,
  setDrawersSyncNonce,
  setHasDefaultSorting,
  setIsMetaAbsent,
} = vi.hoisted(() => {
  let columnsState: Record<string, unknown> = {
    columns: [{ key: 'status', label: 'Status' }],
    sorting: [],
  };

  const mockColumnsStore = {
    get: vi.fn(() => columnsState),
    set: vi.fn((value: Record<string, unknown>) => {
      columnsState = { ...columnsState, ...value };
    }),
  };

  let drawersSyncNonce = 0;
  let hasDefaultSorting = false;
  let isMetaAbsent = false;
  let aggregates: readonly unknown[] = [];
  let groupingKeys: readonly string[] = [];

  const mockMetaStore = {
    get: vi.fn(() =>
      isMetaAbsent
        ? undefined
        : {
            drawersSyncNonce,
            hasDefaultSorting,
            persistenceKey: 'orders-table',
          },
    ),
    set: vi.fn((value: { readonly drawersSyncNonce?: number }) => {
      drawersSyncNonce = value.drawersSyncNonce ?? drawersSyncNonce;
    }),
  };

  const mockGroupingStore = {
    get: vi.fn(() => ({ aggregates, keys: groupingKeys })),
  };

  const mockDataStore = { get: vi.fn(() => ({ data: [] })), set: vi.fn() };
  const mockPersistTableState = vi.fn();

  return {
    mockColumnsStore,
    mockMetaStore,
    mockPersistTableState,
    mockUsePersistTableStateAction: () => mockPersistTableState,
    mockUseTableConfigContextValue: () => ({
      columnsStore: mockColumnsStore,
      groupingStore: mockGroupingStore,
      metaStore: mockMetaStore,
    }),
    mockUseTableDataContextValue: () => ({ dataStore: mockDataStore }),
    setAggregates: ({
      keys,
      nextAggregates,
    }: {
      readonly keys: readonly string[];
      readonly nextAggregates: readonly TableColumnAggregate[];
    }) => {
      aggregates = nextAggregates;
      groupingKeys = keys;
    },
    setColumnsState: (nextState: Record<string, unknown>) => {
      columnsState = nextState;
    },
    setDrawersSyncNonce: (nextNonce: number) => {
      drawersSyncNonce = nextNonce;
    },
    setHasDefaultSorting: (hasDefault: boolean) => {
      hasDefaultSorting = hasDefault;
    },
    setIsMetaAbsent: (isAbsent: boolean) => {
      isMetaAbsent = isAbsent;
    },
  };
});

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: mockUseTableConfigContextValue,
  }),
);

vi.mock(
  '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook',
  () => ({
    useTableDataContextValue: mockUseTableDataContextValue,
  }),
);

vi.mock('./hooks/usePersistTableStateAction.hook', () => ({
  usePersistTableStateAction: mockUsePersistTableStateAction,
}));

const renderSetColumnSorting = (sortMode?: TableSortMode) =>
  renderHook(() => useSetColumnSorting<Row>(), {
    wrapper: ({ children }) =>
      createElement(
        TablePresentationContext,
        { value: resolveTablePresentation({ sortMode }) },
        children,
      ),
  }).result;

describe('useSetColumnSorting', () => {
  beforeEach(() => {
    setColumnsState({
      columnOrder: ['priority', 'status', 'total_amount'],
      columnPinning: { left: [], right: [] },
      columns: [
        { key: 'priority', label: 'Priority' },
        { key: 'status', label: 'Status' },
        { dataType: 'number', key: 'total_amount', label: 'Total Amount' },
      ],
      sorting: [],
    });
    setAggregates({ keys: [], nextAggregates: [] });
    setDrawersSyncNonce(0);
    setHasDefaultSorting(false);
    setIsMetaAbsent(false);
    mockPersistTableState.mockReset();
    mockPersistTableState.mockReturnValue(true);
  });

  it('reads the latest sorting state on every invocation', () => {
    const result = renderSetColumnSorting();

    act(() => {
      result.current({ columnKey: 'status', direction: 'asc' });
    });

    act(() => {
      result.current({ columnKey: 'priority', direction: 'desc' });
    });

    expect(mockPersistTableState).toHaveBeenLastCalledWith({
      searchParamKey: 'sorting',
      searchParamValue: '{"status":"asc","priority":"desc"}',
    });
    expect(mockMetaStore.set).toHaveBeenCalledWith({ drawersSyncNonce: 2 });
  });

  it('replaces the sorted column with the picked one in single mode', () => {
    const result = renderSetColumnSorting('single');

    act(() => {
      result.current({ columnKey: 'status', direction: 'desc' });
    });

    act(() => {
      result.current({ columnKey: 'priority', direction: 'asc' });
    });

    expect(mockColumnsStore.set).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: [{ columnKey: 'priority', direction: 'asc' }],
      }),
    );
    expect(mockPersistTableState).toHaveBeenLastCalledWith({
      searchParamKey: 'sorting',
      searchParamValue: '{"priority":"asc"}',
    });
  });

  it('lets a caller replace the whole sort of a multiple-mode table', () => {
    const result = renderSetColumnSorting();

    act(() => {
      result.current({ columnKey: 'status', direction: 'desc' });
    });
    act(() => {
      result.current({
        columnKey: 'priority',
        direction: 'asc',
        sortMode: 'single',
      });
    });

    expect(mockColumnsStore.set).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: [{ columnKey: 'priority', direction: 'asc' }],
      }),
    );
  });

  it('asks for a silent save only when the caller does', () => {
    const result = renderSetColumnSorting();

    act(() => {
      result.current({
        columnKey: 'status',
        direction: 'asc',
        isSilent: true,
      });
    });

    expect(mockPersistTableState).toHaveBeenLastCalledWith({
      entries: [
        { searchParamKey: 'sorting', searchParamValue: '{"status":"asc"}' },
      ],
      isSilent: true,
    });
  });

  it('clears the only sorted column in single mode', () => {
    const result = renderSetColumnSorting('single');

    act(() => {
      result.current({ columnKey: 'status', direction: 'desc' });
    });

    act(() => {
      result.current({ columnKey: 'status', direction: undefined });
    });

    expect(mockColumnsStore.set).toHaveBeenLastCalledWith(
      expect.objectContaining({ sorting: [] }),
    );
  });

  it('writes a lookup that still holds the measure columns', () => {
    setAggregates({
      keys: ['status'],
      nextAggregates: [{ columnKey: 'total_amount', fn: 'avg' }],
    });

    const result = renderSetColumnSorting();

    act(() => {
      result.current({ columnKey: 'total_amount:avg', direction: 'desc' });
    });

    const written = mockColumnsStore.set.mock.calls.at(-1)?.[0] as {
      readonly normalizedColumns: Record<string, unknown>;
      readonly pinnedColumnPartition: Record<
        string,
        readonly { readonly key: string }[]
      >;
    };

    const painted = Object.values(written.pinnedColumnPartition)
      .flat()
      .map((column) => String(column.key));

    expect(painted).toContain('total_amount:avg');
    expect(
      painted.filter(
        (columnKey) => !Object.hasOwn(written.normalizedColumns, columnKey),
      ),
    ).toStrictEqual([]);
  });

  it('writes the empty envelope when it clears the sort of a route with a default', () => {
    setColumnsState({
      columnOrder: ['priority', 'status', 'total_amount'],
      columnPinning: { left: [], right: [] },
      columns: [{ key: 'status', label: 'Status' }],
      sorting: [{ columnKey: 'status', direction: 'desc' }],
    });
    setHasDefaultSorting(true);
    const result = renderSetColumnSorting();

    act(() => {
      result.current({ columnKey: 'status', direction: undefined });
    });

    expect(mockPersistTableState).toHaveBeenLastCalledWith({
      searchParamKey: 'sorting',
      searchParamValue: '{}',
    });
  });

  it('drops the param for a cleared sort when the table has no meta state', () => {
    setColumnsState({
      columnOrder: ['priority', 'status', 'total_amount'],
      columnPinning: { left: [], right: [] },
      columns: [{ key: 'status', label: 'Status' }],
      sorting: [{ columnKey: 'status', direction: 'desc' }],
    });
    setIsMetaAbsent(true);
    const result = renderSetColumnSorting();

    act(() => {
      result.current({ columnKey: 'status', direction: undefined });
    });

    expect(mockPersistTableState).toHaveBeenLastCalledWith({
      searchParamKey: 'sorting',
      searchParamValue: undefined,
    });
  });
});
