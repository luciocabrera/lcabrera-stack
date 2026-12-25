// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableMetaState } from '#ui/components/Table/Table.types';

import { useSetColumnFilter } from './useSetColumnFilter.hook';

const { metaStore, persistTableState } = vi.hoisted(() => ({
  metaStore: {
    get: vi.fn<() => Partial<TableMetaState> | undefined>(),
  },
  persistTableState: vi.fn(() => true),
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({
      columnsStore: {
        get: () => ({
          columnFilters: {
            status: { operator: 'equals', type: 'text', value: 'open' },
          },
        }),
        set: vi.fn(),
      },
      metaStore,
    }),
  }),
);

vi.mock(
  '#ui/components/Table/contexts/TableData/data/useTableDataContextValue.hook',
  () => ({
    useTableDataContextValue: () => ({ dataStore: { set: vi.fn() } }),
  }),
);

vi.mock('./hooks/usePersistTableStateAction.hook', () => ({
  usePersistTableStateAction: () => persistTableState,
}));

const removeStatusFilterWith = (
  metaState: Partial<TableMetaState> | undefined,
) => {
  metaStore.get.mockReturnValue(metaState);

  const { result } = renderHook(() =>
    useSetColumnFilter<{ readonly status: string }>(),
  );

  act(() => {
    result.current({ columnKey: 'status' });
  });

  return persistTableState.mock.lastCall?.at(0);
};

describe('useSetColumnFilter on a route with default filters', () => {
  beforeEach(() => {
    persistTableState.mockClear();
  });

  it('records removing the last filter as the empty envelope', () => {
    expect(
      removeStatusFilterWith({
        hasDefaultFilters: true,
        persistenceKey: 'orders-table',
      }),
    ).toStrictEqual({ searchParamKey: 'filters', searchParamValue: '{}' });
  });

  it('drops the param for the last filter removed when the table has no meta state', () => {
    expect(removeStatusFilterWith(undefined)).toStrictEqual({
      searchParamKey: 'filters',
      searchParamValue: undefined,
    });
  });
});
