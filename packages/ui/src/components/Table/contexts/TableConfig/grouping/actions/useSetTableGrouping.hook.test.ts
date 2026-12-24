// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { getInitialGroupingState } from '#ui/components/Table/contexts/TableConfig/utils';

import { useSetTableGrouping } from './useSetTableGrouping.hook';

const {
  mockColumnsStore,
  mockGroupingStore,
  mockMetaStore,
  mockPersistTableState,
  mockResolveGroupingColumnsPatch,
} = vi.hoisted(() => ({
  mockColumnsStore: { get: vi.fn(), set: vi.fn() },
  mockGroupingStore: { get: vi.fn(), set: vi.fn() },
  mockMetaStore: { get: vi.fn(), set: vi.fn() },
  mockPersistTableState: vi.fn(),
  mockResolveGroupingColumnsPatch: vi.fn(),
}));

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
    useTableDataContextValue: () => ({
      dataStore: { get: () => ({ data: [] }), set: vi.fn() },
    }),
  }),
);

vi.mock('../../columns/actions/hooks/usePersistTableStateAction.hook', () => ({
  usePersistTableStateAction: () => mockPersistTableState,
}));

vi.mock('./utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./utils')>()),
  resolveGroupingColumnsPatch: mockResolveGroupingColumnsPatch,
}));

const SORTED_BY_MEASURE = [
  { columnKey: 'amount:sum', direction: 'desc' as const },
];

const groupByStatus = () => {
  const { result } = renderHook(() => useSetTableGrouping());

  act(() => {
    result.current((current) => ({ ...current, keys: ['status'] }));
  });

  return mockPersistTableState.mock.calls.at(-1)?.[0] as readonly {
    readonly searchParamKey: string;
    readonly searchParamValue?: string;
  }[];
};

const sortingEntryOf = (
  entries: readonly {
    readonly searchParamKey: string;
    readonly searchParamValue?: string;
  }[],
) => entries.find((entry) => entry.searchParamKey === 'sorting');

describe('useSetTableGrouping', () => {
  beforeEach(() => {
    mockPersistTableState.mockReset();
    mockPersistTableState.mockReturnValue(true);
    mockGroupingStore.get.mockReturnValue(getInitialGroupingState({}));
    mockColumnsStore.get.mockReturnValue({ sorting: SORTED_BY_MEASURE });
    mockResolveGroupingColumnsPatch.mockReturnValue({ sorting: [] });
  });

  it('writes the empty sorting envelope when a regroup drops the sort of a route with a default', () => {
    mockMetaStore.get.mockReturnValue({ hasDefaultSorting: true });

    expect(sortingEntryOf(groupByStatus())?.searchParamValue).toBe('{}');
  });

  it('drops the sorting param when a regroup drops the sort of a route without one', () => {
    mockMetaStore.get.mockReturnValue({});

    const entry = sortingEntryOf(groupByStatus());

    expect(entry).toBeDefined();
    expect(entry?.searchParamValue).toBeUndefined();
  });

  it('writes no sorting entry when the regroup leaves the sort alone', () => {
    mockMetaStore.get.mockReturnValue({ hasDefaultSorting: true });
    mockResolveGroupingColumnsPatch.mockReturnValue({
      sorting: SORTED_BY_MEASURE,
    });

    expect(sortingEntryOf(groupByStatus())).toBeUndefined();
  });

  it('drops the sorting param when the table has no meta state', () => {
    mockMetaStore.get.mockReturnValue(undefined);

    const entry = sortingEntryOf(groupByStatus());

    expect(entry).toBeDefined();
    expect(entry?.searchParamValue).toBeUndefined();
  });
});
