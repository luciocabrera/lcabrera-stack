// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { InitialSortingContext } from '#ui/components/Table/contexts/TableConfig/InitialSortingContext.context';
import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import { useRestoreStartingSort } from './useRestoreStartingSort.hook';

const STARTING_SORT = [{ columnKey: 'day', direction: 'desc' }] as const;
const PICKED_SORT = [{ columnKey: 'name', direction: 'asc' }];

const COLUMNS_STATE = {
  columnOrder: ['name', 'day'],
  columnPinning: { left: [], right: [] },
  columns: [
    { key: 'name', label: 'Name' },
    { key: 'day', label: 'Day' },
  ],
  sorting: PICKED_SORT,
};

const META_STATE = {
  drawersSyncNonce: 4,
  hasDefaultSorting: true,
  isDefaultSortingActive: false,
};

const { config, data, persist } = vi.hoisted(() => ({
  config: { current: {} },
  data: { current: {} },
  persist: vi.fn(),
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({ useTableConfigContextValue: () => config.current }),
);

vi.mock(
  '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook',
  () => ({ useTableDataContextValue: () => data.current }),
);

vi.mock('./hooks/usePersistTableStateAction.hook', () => ({
  usePersistTableStateAction: () => persist,
}));

type RestoreArgs = {
  readonly meta?: Partial<typeof META_STATE>;
  readonly startingSort?: readonly [] | typeof STARTING_SORT;
};

const restore = ({
  meta = {},
  startingSort = STARTING_SORT,
}: RestoreArgs = {}) => {
  const columnsStore = createMockStore(COLUMNS_STATE);
  const metaStore = createMockStore({ ...META_STATE, ...meta });
  const dataStore = createMockStore({ data: [], isLoading: false });
  config.current = {
    columnsStore,
    groupingStore: createMockStore({ aggregates: [], keys: [] }),
    metaStore,
  };
  data.current = { dataStore };

  const { result } = renderHook(() => useRestoreStartingSort(), {
    wrapper: ({ children }) =>
      createElement(InitialSortingContext, { value: startingSort }, children),
  });
  act(() => {
    result.current();
  });

  return {
    isLoading: dataStore.get().isLoading,
    meta: metaStore.get(),
    sorting: columnsStore.get().sorting,
  };
};

beforeEach(() => {
  persist.mockReset();
  persist.mockReturnValue(true);
});

describe('useRestoreStartingSort', () => {
  it('brings the starting sort back without a message', () => {
    expect(restore()).toStrictEqual({
      isLoading: true,
      meta: {
        drawersSyncNonce: 5,
        hasDefaultSorting: true,
        isDefaultSortingActive: true,
      },
      sorting: STARTING_SORT,
    });
    expect(persist).toHaveBeenCalledExactlyOnceWith({
      entries: [{ searchParamKey: 'sorting', searchParamValue: '' }],
      isSilent: true,
      searchStep: 'add',
    });
  });

  it.each([
    { expected: true, hasDefaultSorting: false, startingSort: STARTING_SORT },
    { expected: true, hasDefaultSorting: true, startingSort: [] as const },
    { expected: false, hasDefaultSorting: false, startingSort: [] as const },
  ])(
    'marks the sort as the default one: $expected, with a loader default: $hasDefaultSorting, and the start $startingSort',
    ({ expected, hasDefaultSorting, startingSort }) => {
      expect(
        restore({ meta: { hasDefaultSorting }, startingSort }).meta
          .isDefaultSortingActive,
      ).toBe(expected);
    },
  );

  it('changes nothing when the sort could not be saved', () => {
    persist.mockReturnValue(false);

    expect(restore()).toStrictEqual({
      isLoading: false,
      meta: META_STATE,
      sorting: PICKED_SORT,
    });
  });
});
