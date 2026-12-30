// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { useResetTableSettings } from './useResetTableSettings.hook';

const {
  drawerChoicesStore,
  drawerColumnsStore,
  drawerDensityStore,
  drawerGroupingStore,
  setTableColumnsState,
  setTableGrouping,
  startingSorting,
  tableColumnsState,
  tableColumnsStore,
  tableGroupingStore,
  tableMetaStore,
} = vi.hoisted(() => {
  let state:
    | undefined
    | {
        readonly columnFilters?: Record<string, unknown>;
        readonly columnOrder?: readonly string[];
        readonly columnPinning?: {
          readonly left: readonly string[];
          readonly right: readonly string[];
        };
        readonly columnSizing?: Record<string, number>;
        readonly columnVisibility?: Record<string, boolean>;
        readonly sorting?: readonly unknown[];
      };

  let grouping: {
    readonly aggregates: readonly {
      readonly columnKey: string;
      readonly fn: string;
    }[];
    readonly columnAxis?: string;
    readonly keys: readonly string[];
    readonly mode: string;
    readonly periods: Record<string, string>;
    readonly shares: readonly {
      readonly columnKey: string;
      readonly fn: string;
    }[];
    readonly totalsPlacement: 'first' | 'last';
  } = {
    aggregates: [],
    keys: [],
    mode: 'flat',
    periods: {},
    shares: [],
    totalsPlacement: 'last',
  };

  return {
    drawerChoicesStore: {
      set: vi.fn(),
    },
    drawerColumnsStore: {
      set: vi.fn(),
    },
    drawerDensityStore: {
      set: vi.fn(),
    },
    drawerGroupingStore: {
      set: vi.fn(),
    },
    setTableColumnsState: (next: typeof state) => {
      state = next;
    },
    setTableGrouping: (next: typeof grouping) => {
      grouping = next;
    },
    startingSorting: { current: [] as SortingState },
    tableColumnsState: () => state,
    tableColumnsStore: {
      get: vi.fn(() => state),
    },
    tableGroupingStore: {
      get: vi.fn(() => grouping),
    },
    tableMetaStore: {
      get: vi.fn(() => ({ density: 'comfortable', titleDensity: 'dense' })),
    },
  };
});

vi.mock('#ui/components/Table/hooks/useStartingSorting.hook', () => ({
  useStartingSorting: () => startingSorting.current,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      columnsStore: tableColumnsStore,
      groupingStore: tableGroupingStore,
      metaStore: tableMetaStore,
    }),
  }),
);

vi.mock('../useTableDrawerContextValue.hook', () => ({
  useTableDrawerContextValue: () => ({
    choicesStore: drawerChoicesStore,
    columnsStore: drawerColumnsStore,
    densityStore: drawerDensityStore,
    groupingStore: drawerGroupingStore,
  }),
}));

describe('useResetTableSettings', () => {
  beforeEach(() => {
    setTableColumnsState(undefined);
    setTableGrouping({
      aggregates: [],
      keys: [],
      mode: 'flat',
      periods: {},
      shares: [],
      totalsPlacement: 'last',
    });
  });

  it('copies table config slices into drawer state when values exist', () => {
    setTableColumnsState({
      columnFilters: { status: ['equals', 'open'] },
      columnOrder: ['id', 'status'],
      columnPinning: { left: ['id'], right: ['status'] },
      columnSizing: { id: 120 },
      columnVisibility: { id: true, status: true },
      sorting: [{ column: 'id', direction: 'asc' }],
    });

    const { result } = renderHook(() => useResetTableSettings());

    act(() => {
      result.current();
    });

    expect(tableColumnsState()).toBeDefined();
    expect(drawerColumnsStore.set).toHaveBeenCalledWith({
      columnFilters: { status: ['equals', 'open'] },
      columnOrder: ['id', 'status'],
      columnPinning: { left: ['id'], right: ['status'] },
      columnSizing: { id: 120 },
      columnVisibility: { id: true, status: true },
      sorting: [{ column: 'id', direction: 'asc' }],
    });
  });

  it('goes back to the starting order of a list that has one', () => {
    startingSorting.current = [{ columnKey: 'day', direction: 'desc' }];
    setTableColumnsState({ sorting: [{ columnKey: 'id', direction: 'asc' }] });

    const { result } = renderHook(() => useResetTableSettings());
    act(() => {
      result.current();
    });

    expect(drawerColumnsStore.set).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: [{ columnKey: 'day', direction: 'desc' }],
      }),
    );
    startingSorting.current = [];
  });

  it('applies safe empty defaults when table config state is missing', () => {
    const { result } = renderHook(() => useResetTableSettings());

    act(() => {
      result.current();
    });

    expect(drawerColumnsStore.set).toHaveBeenCalledWith({
      columnFilters: {},
      columnOrder: [],
      columnPinning: { left: [], right: [] },
      columnSizing: {},
      columnVisibility: new Set(),
      sorting: [],
    });
  });
  it('re-seeds the grouping draft from the live grouping, including the column axis', () => {
    const grouping = {
      aggregates: [{ columnKey: 'total', fn: 'sum' }],
      columnAxis: 'order_status',
      keys: ['status'],
      mode: 'flat',
      periods: {},
      shares: [],
      totalsPlacement: 'last' as const,
    };

    setTableGrouping(grouping);

    const { result } = renderHook(() => useResetTableSettings());

    act(() => {
      result.current();
    });

    expect(drawerGroupingStore.set).toHaveBeenCalledWith(grouping);
  });

  it('drops the staged view, sort signs and quick actions', () => {
    const { result } = renderHook(() => useResetTableSettings());

    act(() => {
      result.current();
    });

    expect(drawerChoicesStore.set).toHaveBeenCalledWith({
      areSortSignsShown: true,
      quickActions: [],
      view: 'adaptive',
    });
  });

  it('drops the staged levels back to the ones the table holds', () => {
    const { result } = renderHook(() => useResetTableSettings());

    act(() => {
      result.current();
    });

    expect(drawerDensityStore.set).toHaveBeenCalledWith({
      density: 'comfortable',
      headerDensity: undefined,
      titleDensity: 'dense',
    });
  });
});
