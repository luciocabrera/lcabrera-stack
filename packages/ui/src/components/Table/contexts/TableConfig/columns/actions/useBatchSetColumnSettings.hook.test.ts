// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableMetaState } from '#ui/components/Table/Table.types';

import { getInitialGroupingState } from '#ui/components/Table/contexts/TableConfig/utils';

import { useBatchSetColumnSettings } from './useBatchSetColumnSettings.hook';

const NO_GROUPING = getInitialGroupingState({});

const {
  mockBuildPersistencePayload,
  mockColumnsStore,
  mockDataStore,
  mockGroupingStore,
  mockMetaStore,
  mockPersistTableState,
  mockPersistUiFlags,
  mockResolveBatchColumnSettingsUpdate,
  setColumnsState,
} = vi.hoisted(() => {
  let columnsState = {
    columnFilters: {},
    columnOrder: ['id', 'name', 'age'],
    columnPinning: { left: ['id'], right: [] },
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'age', label: 'Age' },
    ],
    columnSizing: { actions: 0, age: 80, id: 100, name: 140 },
    columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
    sorting: [],
    staticKeys: new Set<string>(['id']),
  };

  return {
    mockBuildPersistencePayload: vi.fn(() => [
      { persistenceKey: 'orders-table', slice: 'sorting', valueSlice: [] },
    ]),
    mockColumnsStore: {
      get: vi.fn(() => columnsState),
      set: vi.fn(),
    },
    mockDataStore: {
      get: vi.fn(() => ({ data: [] })),
      set: vi.fn(),
    },
    mockGroupingStore: {
      get: vi.fn(),
      set: vi.fn(),
    },
    mockMetaStore: {
      get: vi.fn<() => Partial<TableMetaState> | undefined>(() => ({
        isColumnSettingsPinned: false,
        isTableSettingsOpen: false,
        persistenceKey: 'orders-table',
        wasTableSettingsOpenBeforeColumnSettings: false,
      })),
      set: vi.fn(),
    },
    mockPersistTableState: vi.fn(),
    mockPersistUiFlags: vi.fn(),
    mockResolveBatchColumnSettingsUpdate: vi.fn(() => ({
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'ali' },
      },
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: { actions: 0, age: 80, id: 100, name: 220 },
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
          sortDirection: 'desc',
          sortIndex: 0,
        },
      },
      pinnedColumnOffsets: {
        name: {
          isFirstPinnedRight: true,
          isLastPinnedLeft: false,
          offset: 0,
          side: 'right',
        },
      },
      pinnedColumnPartition: {
        centerCols: [{ key: 'age', label: 'Age' }],
        leftPinnedCols: [{ key: 'id', label: 'ID' }],
        rightPinnedCols: [{ key: 'name', label: 'Name' }],
      },
      sorting: [{ columnKey: 'name', direction: 'desc' }],
    })),
    setColumnsState: (nextState: typeof columnsState) => {
      columnsState = nextState;
    },
  };
});

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      columnsStore: mockColumnsStore,
      groupingStore: mockGroupingStore,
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

vi.mock('./utils/resolveBatchColumnSettingsUpdate.util', () => ({
  resolveBatchColumnSettingsUpdate: mockResolveBatchColumnSettingsUpdate,
}));

const clearNameSortWith = (metaState: Partial<TableMetaState> | undefined) => {
  mockMetaStore.get.mockReturnValueOnce(metaState);

  const { result } = renderHook(() =>
    useBatchSetColumnSettings<{
      readonly age: number;
      readonly id: string;
      readonly name: string;
    }>(),
  );

  act(() => {
    result.current({ columnKey: 'name', sorting: undefined });
  });
};

describe('useBatchSetColumnSettings', () => {
  beforeEach(() => {
    setColumnsState({
      columnFilters: {},
      columnOrder: ['id', 'name', 'age'],
      columnPinning: { left: ['id'], right: [] },
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'age', label: 'Age' },
      ],
      columnSizing: { actions: 0, age: 80, id: 100, name: 140 },
      columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
      sorting: [],
      staticKeys: new Set<string>(['id']),
    });
    mockGroupingStore.get.mockReturnValue(NO_GROUPING);
    mockPersistTableState.mockReturnValue(true);
  });

  it('orchestrates the extracted utilities and commits the merged state', () => {
    const { result } = renderHook(() =>
      useBatchSetColumnSettings<{
        readonly age: number;
        readonly id: string;
        readonly name: string;
      }>(),
    );

    act(() => {
      result.current({
        columnFilter: { operator: 'contains', type: 'text', value: 'ali' },
        columnKey: 'name',
        columnPinning: 'right',
        columnSizing: 220,
        sorting: 'desc',
      });
    });

    expect(mockDataStore.set).toHaveBeenCalledWith({
      isLoading: true,
    });
    expect(mockColumnsStore.get).toHaveBeenCalledTimes(1);
    expect(mockResolveBatchColumnSettingsUpdate).toHaveBeenCalledWith({
      aggregates: [],
      columnsState: {
        columnFilters: {},
        columnOrder: ['id', 'name', 'age'],
        columnPinning: { left: ['id'], right: [] },
        columns: [
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Name' },
          { key: 'age', label: 'Age' },
        ],
        columnSizing: { actions: 0, age: 80, id: 100, name: 140 },
        columnVisibility: new Set<'actions' | 'age' | 'id' | 'name'>(['age']),
        sorting: [],
        staticKeys: new Set<string>(['id']),
      },
      groupingKeys: [],
      settings: {
        columnFilter: { operator: 'contains', type: 'text', value: 'ali' },
        columnKey: 'name',
        columnPinning: 'right',
        columnSizing: 220,
        sorting: 'desc',
      },
      sortMode: 'multiple',
    });
    expect(mockBuildPersistencePayload).toHaveBeenCalledWith({
      columnFilters: {
        name: { operator: 'contains', type: 'text', value: 'ali' },
      },
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: { actions: 0, age: 80, id: 100, name: 220 },
      persistenceKey: 'orders-table',
      sorting: [{ columnKey: 'name', direction: 'desc' }],
    });
    expect(mockPersistTableState).toHaveBeenCalledWith([
      { persistenceKey: 'orders-table', slice: 'sorting', valueSlice: [] },
    ]);
    expect(mockColumnsStore.set).toHaveBeenCalledWith(
      mockResolveBatchColumnSettingsUpdate.mock.results[0]?.value,
    );
    expect(mockPersistUiFlags).toHaveBeenCalledWith({
      currentState: {
        isColumnSettingsPinned: false,
        isTableSettingsOpen: false,
        persistenceKey: 'orders-table',
        wasTableSettingsOpenBeforeColumnSettings: false,
      },
      nextStatePatch: {
        isColumnSettingsOpen: false,
        isTableSettingsOpen: false,
        wasTableSettingsOpenBeforeColumnSettings: false,
      },
    });
    expect(mockMetaStore.set).toHaveBeenCalledWith({
      isColumnSettingsOpen: false,
      isTableSettingsOpen: false,
      wasTableSettingsOpenBeforeColumnSettings: false,
    });
  });

  it('restores table settings visibility when column drawer closes after hijacking it', () => {
    mockMetaStore.get.mockReturnValue({
      isColumnSettingsPinned: false,
      isTableSettingsOpen: false,
      persistenceKey: 'orders-table',
      wasTableSettingsOpenBeforeColumnSettings: true,
    });

    const { result } = renderHook(() =>
      useBatchSetColumnSettings<{
        readonly age: number;
        readonly id: string;
        readonly name: string;
      }>(),
    );

    act(() => {
      result.current({
        columnFilter: { operator: 'contains', type: 'text', value: 'ali' },
        columnKey: 'name',
        columnPinning: 'right',
        columnSizing: 220,
        sorting: 'desc',
      });
    });

    expect(mockMetaStore.set).toHaveBeenCalledWith({
      isColumnSettingsOpen: false,
      isTableSettingsOpen: true,
      wasTableSettingsOpenBeforeColumnSettings: false,
    });
  });

  it('keeps column settings drawer open after accept when drawer is pinned', () => {
    mockMetaStore.get.mockReturnValue({
      isColumnSettingsPinned: true,
      isTableSettingsOpen: false,
      persistenceKey: 'orders-table',
      wasTableSettingsOpenBeforeColumnSettings: true,
    });

    const { result } = renderHook(() =>
      useBatchSetColumnSettings<{
        readonly age: number;
        readonly id: string;
        readonly name: string;
      }>(),
    );

    act(() => {
      result.current({
        columnFilter: { operator: 'contains', type: 'text', value: 'ali' },
        columnKey: 'name',
        columnPinning: 'right',
        columnSizing: 220,
        sorting: 'desc',
      });
    });

    expect(mockMetaStore.set).toHaveBeenCalledWith({
      isColumnSettingsOpen: true,
    });
  });

  it('does not set isLoading when only UI-only changes occur (column width, pinning)', () => {
    mockResolveBatchColumnSettingsUpdate.mockReturnValue({
      columnFilters: {},
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: { actions: 0, age: 80, id: 100, name: 220 },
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
        name: {
          isFirstPinnedRight: true,
          isLastPinnedLeft: false,
          offset: 0,
          side: 'right',
        },
      },
      pinnedColumnPartition: {
        centerCols: [{ key: 'age', label: 'Age' }],
        leftPinnedCols: [{ key: 'id', label: 'ID' }],
        rightPinnedCols: [{ key: 'name', label: 'Name' }],
      },
      sorting: [],
    } as unknown as Parameters<
      typeof mockResolveBatchColumnSettingsUpdate.mockReturnValue
    >[0]);

    const { result } = renderHook(() =>
      useBatchSetColumnSettings<{
        readonly age: number;
        readonly id: string;
        readonly name: string;
      }>(),
    );

    act(() => {
      result.current({
        columnKey: 'name',
        columnPinning: 'right',
        columnSizing: 220,
      });
    });

    expect(mockDataStore.set).not.toHaveBeenCalled();
    expect(mockPersistTableState).toHaveBeenCalledTimes(1);
    expect(mockColumnsStore.set).toHaveBeenCalledWith(
      mockResolveBatchColumnSettingsUpdate.mock.results[0]?.value,
    );
  });

  it('sets isLoading when query-affecting changes occur (filters or sorting)', () => {
    mockResolveBatchColumnSettingsUpdate.mockReturnValue({
      columnFilters: {
        name: {
          operator: 'contains' as const,
          type: 'text' as const,
          value: 'test',
        },
      },
      columnOrder: ['id', 'age', 'name'],
      columnPinning: { left: ['id'], right: ['name'] },
      columnSizing: { actions: 0, age: 80, id: 100, name: 220 },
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
          sortDirection: 'desc',
          sortIndex: 0,
        },
      },
      pinnedColumnOffsets: {
        name: {
          isFirstPinnedRight: true,
          isLastPinnedLeft: false,
          offset: 0,
          side: 'right',
        },
      },
      pinnedColumnPartition: {
        centerCols: [{ key: 'age', label: 'Age' }],
        leftPinnedCols: [{ key: 'id', label: 'ID' }],
        rightPinnedCols: [{ key: 'name', label: 'Name' }],
      },
      sorting: [{ columnKey: 'name', direction: 'desc' }],
    });

    const { result } = renderHook(() =>
      useBatchSetColumnSettings<{
        readonly age: number;
        readonly id: string;
        readonly name: string;
      }>(),
    );

    act(() => {
      result.current({
        columnKey: 'name',
        sorting: 'desc',
      });
    });

    expect(mockDataStore.set).toHaveBeenCalledWith({
      isLoading: true,
    });
  });

  it('tells the payload a route has a default sort, so a clear records itself', () => {
    clearNameSortWith({
      hasDefaultSorting: true,
      isColumnSettingsPinned: false,
      isTableSettingsOpen: false,
      persistenceKey: 'orders-table',
      wasTableSettingsOpenBeforeColumnSettings: false,
    });

    expect(mockBuildPersistencePayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ hasDefaultSorting: true }),
    );
  });

  it('leaves the default sort out when the table has no meta state', () => {
    clearNameSortWith(undefined);

    expect(mockBuildPersistencePayload).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ hasDefaultSorting: expect.anything() }),
    );
  });

  it('tells the payload a route has default filters, so removing them records itself', () => {
    clearNameSortWith({
      hasDefaultFilters: true,
      isColumnSettingsPinned: false,
      isTableSettingsOpen: false,
      persistenceKey: 'orders-table',
      wasTableSettingsOpenBeforeColumnSettings: false,
    });

    expect(mockBuildPersistencePayload).toHaveBeenLastCalledWith(
      expect.objectContaining({ hasDefaultFilters: true }),
    );
  });

  it('leaves the default filters out when the table has no meta state', () => {
    clearNameSortWith(undefined);

    expect(mockBuildPersistencePayload).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ hasDefaultFilters: expect.anything() }),
    );
  });

  it.each([
    { isPersisted: true, written: [{ isDefaultSortingActive: false }] },
    { isPersisted: false, written: [] },
  ])(
    'ends the starting order for a new sort only when it was saved: $isPersisted',
    ({ isPersisted, written }) => {
      mockMetaStore.set.mockClear();
      mockPersistTableState.mockReturnValue(isPersisted);
      mockMetaStore.get.mockReturnValueOnce({
        hasDefaultSorting: true,
        isDefaultSortingActive: true,
        persistenceKey: 'orders-table',
      });

      const { result } = renderHook(() =>
        useBatchSetColumnSettings<{ readonly name: string }>(),
      );

      act(() => {
        result.current({ columnKey: 'name', sorting: 'desc' });
      });

      expect(mockMetaStore.set.mock.calls.flat()).toStrictEqual(
        written.map((patch) => expect.objectContaining(patch)),
      );
    },
  );
});
