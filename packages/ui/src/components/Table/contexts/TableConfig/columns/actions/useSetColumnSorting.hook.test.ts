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
  setIsDefaultSortingActive,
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
  let isDefaultSortingActive: boolean | undefined;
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
            isDefaultSortingActive,
            persistenceKey: 'orders-table',
          },
    ),
    set: vi.fn(
      (value: {
        readonly drawersSyncNonce?: number;
        readonly isDefaultSortingActive?: boolean;
      }) => {
        drawersSyncNonce = value.drawersSyncNonce ?? drawersSyncNonce;
        isDefaultSortingActive =
          value.isDefaultSortingActive ?? isDefaultSortingActive;
      },
    ),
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
    setIsDefaultSortingActive: (isActive?: boolean) => {
      isDefaultSortingActive = isActive;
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

const setSorting = (
  args: Parameters<ReturnType<typeof useSetColumnSorting<Row>>>[0],
) => {
  const result = renderSetColumnSorting();

  act(() => {
    result.current(args);
  });

  return {
    isDefaultSortingActive: mockMetaStore.get()?.isDefaultSortingActive,
    sorting: mockColumnsStore.get().sorting,
  };
};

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
    setIsDefaultSortingActive();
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

  describe('with the starting order in use', () => {
    const STARTING_ORDER = [
      { columnKey: 'priority', direction: 'desc' },
      { columnKey: 'status', direction: 'asc' },
    ] as const;

    beforeEach(() => {
      setColumnsState({
        columnOrder: ['priority', 'status', 'total_amount'],
        columnPinning: { left: [], right: [] },
        columns: [
          { key: 'priority', label: 'Priority' },
          { key: 'status', label: 'Status' },
          { dataType: 'number', key: 'total_amount', label: 'Total Amount' },
        ],
        sorting: [...STARTING_ORDER],
      });
      setHasDefaultSorting(true);
      setIsDefaultSortingActive(true);
    });

    it('replaces it with the first pick and adds the next one behind it', () => {
      expect(
        setSorting({ columnKey: 'total_amount', direction: 'asc' }),
      ).toStrictEqual({
        isDefaultSortingActive: false,
        sorting: [{ columnKey: 'total_amount', direction: 'asc' }],
      });
      expect(
        setSorting({ columnKey: 'status', direction: 'desc' }).sorting,
      ).toStrictEqual([
        { columnKey: 'total_amount', direction: 'asc' },
        { columnKey: 'status', direction: 'desc' },
      ]);
    });

    it('adds behind it when the caller asks to keep it, and the list is then the pick', () => {
      expect(
        setSorting({
          columnKey: 'total_amount',
          direction: 'asc',
          shouldKeepDefaultSorting: true,
        }),
      ).toStrictEqual({
        isDefaultSortingActive: false,
        sorting: [
          ...STARTING_ORDER,
          { columnKey: 'total_amount', direction: 'asc' },
        ],
      });
    });

    it('puts a column in the place replacesColumnKey names and keeps the others', () => {
      expect(
        setSorting({
          columnKey: 'total_amount',
          direction: 'asc',
          replacesColumnKey: 'priority',
        }),
      ).toStrictEqual({
        isDefaultSortingActive: false,
        sorting: [
          { columnKey: 'total_amount', direction: 'asc' },
          { columnKey: 'status', direction: 'asc' },
        ],
      });
    });

    it('changes the places of two of its columns', () => {
      expect(
        setSorting({
          columnKey: 'status',
          direction: 'asc',
          replacesColumnKey: 'priority',
        }).sorting,
      ).toStrictEqual([
        { columnKey: 'status', direction: 'asc' },
        { columnKey: 'priority', direction: 'desc' },
      ]);
    });

    it('stays in use when the sort is refused or does not change', () => {
      const untouched = {
        isDefaultSortingActive: true,
        sorting: [...STARTING_ORDER],
      };

      expect(
        setSorting({ columnKey: 'status', direction: 'asc' }),
      ).toStrictEqual(untouched);

      mockPersistTableState.mockReturnValue(false);
      expect(
        setSorting({ columnKey: 'total_amount', direction: 'asc' }),
      ).toStrictEqual(untouched);
      expect(mockPersistTableState).toHaveBeenCalledTimes(1);
    });
  });
});
