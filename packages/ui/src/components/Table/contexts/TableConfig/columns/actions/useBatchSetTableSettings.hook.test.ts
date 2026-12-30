// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  ColumnFiltersState,
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ColumnVisibilityState,
  SortingState,
} from '#ui/components/Table/Table.types';

import { buildUiFlagsCookieEntry } from '#ui/components/Table/contexts/TableConfig/meta/actions/utils';
import { getInitialGroupingState } from '#ui/components/Table/contexts/TableConfig/utils';

import { useBatchSetTableSettings } from './useBatchSetTableSettings.hook';

type Row = {
  readonly age: number;
  readonly id: string;
  readonly name: string;
};

const CLOSED_DRAWER_FLAGS = {
  currentState: {
    isTableSettingsPinned: false,
    persistenceKey: 'orders-table',
  },
  nextStatePatch: {
    isTableSettingsOpen: false,
  },
  totalsPlacement: 'last' as const,
};
const NO_GROUPING = getInitialGroupingState({});
const NAME_GROUPING = getInitialGroupingState({ keys: ['name'] });
const NAME_AGE_SUM_GROUPING = getInitialGroupingState({
  aggregates: [{ columnKey: 'age', fn: 'sum' }],
  keys: ['name'],
});
const UNPINNED_EMPTY_SETTINGS = {
  columnFilters: {} as ColumnFiltersState<Row>,
  columnOrder: ['id', 'age', 'name'] as ColumnOrderState<Row>,
  columnPinning: { left: [], right: [] } as ColumnPinningState<Row>,
  columnSizing: {} as ColumnSizingState<Row>,
  columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(),
  sorting: [] as SortingState<Row>,
};

const {
  mockBuildPersistencePayload,
  mockColumnsStore,
  mockDataStore,
  mockLiveGroupingStore,
  mockMetaStore,
  mockPersistTableState,
  mockPersistUiFlags,
  mockResolveBatchTableSettingsUpdate,
  startingSorting,
} = vi.hoisted(() => {
  return {
    mockBuildPersistencePayload: vi.fn(() => [
      {
        persistenceKey: 'orders-table',
        slice: 'columnOrder',
        valueSlice: ['id', 'age', 'name'],
      },
    ]),
    mockColumnsStore: {
      get: vi.fn(() => ({
        columnFilters: {
          name: { operator: 'contains', type: 'text', value: 'ali' },
        },
        columns: [
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Name' },
          { key: 'age', label: 'Age' },
        ],
        sorting: [{ columnKey: 'name', direction: 'asc' }],
      })),
      set: vi.fn(),
    },
    mockDataStore: {
      get: vi.fn(() => ({ data: [] })),
      set: vi.fn(),
    },
    mockLiveGroupingStore: {
      get: vi.fn((): typeof NO_GROUPING | undefined => undefined),
      set: vi.fn(),
    },
    mockMetaStore: {
      get: vi.fn(() => ({
        isTableSettingsPinned: false,
        persistenceKey: 'orders-table',
      })),
      set: vi.fn(),
    },
    mockPersistTableState: vi.fn(),
    mockPersistUiFlags: vi.fn(),
    mockResolveBatchTableSettingsUpdate: vi.fn(() => ({
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'ali' },
      },
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: {
        actions: 0,
        age: 80,
        id: 100,
        name: 220,
      },
      columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
      effectiveColumns: [
        { key: 'id', label: 'ID' },
        { key: 'age', label: 'Age' },
        { key: 'name', label: 'Name' },
      ],
      normalizedColumns: {
        age: { key: 'age', label: 'Age' },
        id: { key: 'id', label: 'ID' },
        name: {
          key: 'name',
          label: 'Name',
          sortDirection: 'asc',
          sortIndex: 0,
        },
      },
      pinnedColumnOffsets: {
        id: {
          isFirstPinnedRight: false,
          isLastPinnedLeft: true,
          offset: 0,
          side: 'left',
        },
      },
      pinnedColumnPartition: {
        centerCols: [{ key: 'age', label: 'Age' }],
        leftPinnedCols: [{ key: 'id', label: 'ID' }],
        rightPinnedCols: [{ key: 'name', label: 'Name' }],
      },
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    })),
    startingSorting: { current: [] as SortingState<Row> },
  };
});

vi.mock('#ui/components/Table/hooks/useStartingSorting.hook', () => ({
  useStartingSorting: () => startingSorting.current,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      columnsStore: mockColumnsStore,
      groupingStore: mockLiveGroupingStore,
      metaStore: mockMetaStore,
    }),
  }),
);

vi.mock(
  '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook',
  () => ({
    useTableDataContextValue: () => ({ dataStore: mockDataStore }),
  }),
);

vi.mock('./hooks/usePersistTableStateAction.hook', () => ({
  usePersistTableStateAction: () => mockPersistTableState,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/meta/actions/usePersistTableUiFlagsAction.hook',
  () => ({
    usePersistTableUiFlagsAction: () => mockPersistUiFlags,
  }),
);

vi.mock('./utils/buildPersistencePayload.util', () => ({
  buildPersistencePayload: mockBuildPersistencePayload,
}));

vi.mock('./utils/resolveBatchTableSettingsUpdate.util', () => ({
  resolveBatchTableSettingsUpdate: mockResolveBatchTableSettingsUpdate,
}));

describe('useBatchSetTableSettings', () => {
  beforeEach(() => {
    mockLiveGroupingStore.get.mockReturnValue(NO_GROUPING);
    mockMetaStore.get.mockReturnValue({
      isTableSettingsPinned: false,
      persistenceKey: 'orders-table',
    });
    mockPersistTableState.mockReturnValue(true);
  });

  it('orchestrates derived state, persistence, and loading around a table-wide update', () => {
    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    const settings: {
      readonly columnFilters: ColumnFiltersState<Row>;
      readonly columnOrder: ColumnOrderState<Row>;
      readonly columnPinning: ColumnPinningState<Row>;
      readonly columnSizing: ColumnSizingState<Row>;
      readonly columnVisibility: ColumnVisibilityState<Row>;
      readonly sorting: SortingState<Row>;
    } = {
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'new-value' },
      } as ColumnFiltersState<Row>,
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: {
        actions: 0,
        age: 80,
        id: 100,
        name: 220,
      } as ColumnSizingState<Row>,
      columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
      sorting: [{ columnKey: 'name', direction: 'desc' }],
    };

    act(() => {
      result.current({
        grouping: NO_GROUPING,
        settings,
        totalsPlacement: 'last',
      });
    });

    expect(mockDataStore.set).toHaveBeenNthCalledWith(1, {
      isLoading: true,
    });
    expect(mockColumnsStore.get).toHaveBeenCalledTimes(1);
    expect(mockResolveBatchTableSettingsUpdate).toHaveBeenCalledWith({
      aggregates: [],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'age', label: 'Age' },
      ],
      groupingKeys: [],
      settings,
    });
    expect(mockBuildPersistencePayload).toHaveBeenCalledWith({
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'new-value' },
      },
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: { actions: 0, age: 80, id: 100, name: 220 },
      columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
      persistenceKey: 'orders-table',
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    });
    expect(mockPersistTableState).toHaveBeenCalledWith({
      cookieEntries: [buildUiFlagsCookieEntry(CLOSED_DRAWER_FLAGS)],
      entries: [
        {
          persistenceKey: 'orders-table',
          slice: 'columnOrder',
          valueSlice: ['id', 'age', 'name'],
        },
      ],
    });
    expect(mockColumnsStore.set).toHaveBeenCalledWith(
      mockResolveBatchTableSettingsUpdate.mock.results[0]?.value,
    );
    expect(mockPersistUiFlags).not.toHaveBeenCalled();
    expect(mockMetaStore.set).toHaveBeenCalledWith({
      isTableSettingsOpen: false,
    });
    expect(mockDataStore.set).toHaveBeenCalledTimes(1);
  });

  it('does not set loading for UI-only table updates when filters/sorting are unchanged', () => {
    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NO_GROUPING,
        settings: {
          columnFilters: {
            name: { operator: 'contains', type: 'text', value: 'ali' },
          } as ColumnFiltersState<Row>,
          columnOrder: ['id', 'age', 'name'],
          columnPinning: { left: ['id'], right: ['name'] },
          columnSizing: {
            actions: 0,
            age: 80,
            id: 100,
            name: 220,
          } as ColumnSizingState<Row>,
          columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
          sorting: [
            { columnKey: 'name', direction: 'asc' },
          ] as SortingState<Row>,
        },
        totalsPlacement: 'last',
      });
    });

    expect(mockPersistTableState).toHaveBeenCalledTimes(1);
    expect(mockDataStore.set).not.toHaveBeenCalled();
    expect(mockColumnsStore.set).toHaveBeenCalledTimes(1);
  });

  it('sets loading when table filters/sorting changed', () => {
    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NO_GROUPING,
        settings: {
          columnFilters: {
            name: { operator: 'contains', type: 'text', value: 'new-value' },
          } as ColumnFiltersState<Row>,
          columnOrder: ['id', 'age', 'name'],
          columnPinning: { left: ['id'], right: ['name'] },
          columnSizing: {
            actions: 0,
            age: 80,
            id: 100,
            name: 220,
          } as ColumnSizingState<Row>,
          columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
          sorting: [
            { columnKey: 'name', direction: 'desc' },
          ] as SortingState<Row>,
        },
        totalsPlacement: 'last',
      });
    });

    expect(mockDataStore.set).toHaveBeenCalledWith({
      isLoading: true,
    });
  });

  it('keeps table settings open when drawer is pinned', () => {
    mockMetaStore.get.mockReturnValue({
      isTableSettingsPinned: true,
      persistenceKey: 'orders-table',
    });

    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NO_GROUPING,
        settings: {
          columnFilters: {} as ColumnFiltersState<Row>,
          columnOrder: ['id', 'age', 'name'],
          columnPinning: { left: ['id'], right: ['name'] },
          columnSizing: {
            actions: 0,
            age: 80,
            id: 100,
            name: 220,
          } as ColumnSizingState<Row>,
          columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
          sorting: [] as SortingState<Row>,
        },
        totalsPlacement: 'last',
      });
    });

    expect(mockColumnsStore.set).toHaveBeenCalledTimes(1);
    expect(mockMetaStore.set).not.toHaveBeenCalledWith({
      isTableSettingsOpen: false,
    });
  });
  it('carries a staged grouping change in the same persistence call as the column state', () => {
    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NAME_AGE_SUM_GROUPING,
        settings: UNPINNED_EMPTY_SETTINGS,
        totalsPlacement: 'last',
      });
    });

    expect(mockPersistTableState).toHaveBeenCalledTimes(1);
    expect(mockPersistTableState).toHaveBeenCalledWith({
      cookieEntries: [buildUiFlagsCookieEntry(CLOSED_DRAWER_FLAGS)],
      entries: [
        {
          persistenceKey: 'orders-table',
          slice: 'columnOrder',
          valueSlice: ['id', 'age', 'name'],
        },
        {
          searchParamKey: 'grouping',
          searchParamValue: '{"agg":["age:sum"],"keys":["name"]}',
        },
      ],
    });
    expect(mockLiveGroupingStore.set).toHaveBeenCalledWith(
      NAME_AGE_SUM_GROUPING,
    );
    expect(mockDataStore.set).toHaveBeenCalledWith({ isLoading: true });
  });

  it('adds no grouping entry when the staged grouping is the applied one', () => {
    mockLiveGroupingStore.get.mockReturnValue(NAME_GROUPING);

    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NAME_GROUPING,
        settings: {
          ...UNPINNED_EMPTY_SETTINGS,
          columnFilters: {
            name: { operator: 'contains', type: 'text', value: 'ali' },
          } as ColumnFiltersState<Row>,
          sorting: [
            { columnKey: 'name', direction: 'asc' },
          ] as SortingState<Row>,
        },
        totalsPlacement: 'last',
      });
    });

    expect(mockPersistTableState).toHaveBeenCalledWith([
      {
        persistenceKey: 'orders-table',
        slice: 'columnOrder',
        valueSlice: ['id', 'age', 'name'],
      },
    ]);
    expect(mockLiveGroupingStore.set).not.toHaveBeenCalled();
    expect(mockDataStore.set).not.toHaveBeenCalled();
  });

  it('leaves the grouping store untouched when persistence refuses the write', () => {
    mockPersistTableState.mockReturnValue(false);

    const { result } = renderHook(() => useBatchSetTableSettings<Row>());

    act(() => {
      result.current({
        grouping: NAME_GROUPING,
        settings: UNPINNED_EMPTY_SETTINGS,
        totalsPlacement: 'last',
      });
    });

    expect(mockLiveGroupingStore.set).not.toHaveBeenCalled();
    expect(mockColumnsStore.set).not.toHaveBeenCalled();
  });

  it.each([
    { direction: 'asc', isPersisted: true, isPinned: true, writes: [] },
    {
      direction: 'asc',
      isPersisted: true,
      isPinned: false,
      writes: [{ isTableSettingsOpen: false }],
    },
    {
      direction: 'desc',
      isPersisted: true,
      isPinned: true,
      writes: [{ isDefaultSortingActive: false }],
    },
    {
      direction: 'desc',
      isPersisted: true,
      isPinned: false,
      writes: [{ isDefaultSortingActive: false, isTableSettingsOpen: false }],
    },
    { direction: 'desc', isPersisted: false, isPinned: false, writes: [] },
  ] as const)(
    'ends the starting order only for a sort that changed and was saved, in one write: $direction, saved $isPersisted, pinned $isPinned',
    ({ direction, isPersisted, isPinned, writes }) => {
      const sorting: SortingState<Row> = [{ columnKey: 'name', direction }];
      const meta = {
        hasDefaultSorting: true,
        isDefaultSortingActive: true,
        isTableSettingsPinned: isPinned,
        persistenceKey: 'orders-table',
      };

      mockMetaStore.set.mockClear();
      mockMetaStore.get.mockReturnValue(meta);
      mockPersistTableState.mockReturnValue(isPersisted);
      mockResolveBatchTableSettingsUpdate.mockReturnValueOnce({
        ...UNPINNED_EMPTY_SETTINGS,
        sorting,
      } as unknown as ReturnType<typeof mockResolveBatchTableSettingsUpdate>);

      const { result } = renderHook(() => useBatchSetTableSettings<Row>());

      act(() => {
        result.current({
          grouping: NO_GROUPING,
          settings: { ...UNPINNED_EMPTY_SETTINGS, sorting },
          totalsPlacement: 'last',
        });
      });

      expect(mockMetaStore.set.mock.calls.flat()).toStrictEqual(writes);
    },
  );

  it('puts the starting order back in use when the accepted sort is that order', () => {
    const sorting: SortingState<Row> = [
      { columnKey: 'age', direction: 'desc' },
    ];
    startingSorting.current = sorting;
    mockMetaStore.set.mockClear();
    mockMetaStore.get.mockReturnValue({
      isTableSettingsPinned: true,
      persistenceKey: 'orders-table',
    });
    mockPersistTableState.mockReturnValue(true);
    mockResolveBatchTableSettingsUpdate.mockReturnValueOnce({
      ...UNPINNED_EMPTY_SETTINGS,
      sorting,
    } as unknown as ReturnType<typeof mockResolveBatchTableSettingsUpdate>);

    const { result } = renderHook(() => useBatchSetTableSettings<Row>());
    act(() => {
      result.current({
        grouping: NO_GROUPING,
        settings: { ...UNPINNED_EMPTY_SETTINGS, sorting },
        totalsPlacement: 'last',
      });
    });
    startingSorting.current = [];

    expect(mockMetaStore.set.mock.calls.flat()).toStrictEqual([
      { isDefaultSortingActive: true },
    ]);
  });
});
