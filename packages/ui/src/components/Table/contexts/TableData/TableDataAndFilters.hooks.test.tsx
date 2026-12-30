// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import type { FiltersDataContextValue } from '../FiltersData/FiltersDataContext.types';
import type { TableDataContextValue } from './TableDataContext.types';

import { useGetFilterData } from '../FiltersData/filters/selectors/useGetFilterData.hook';
import { useFiltersStore } from '../FiltersData/filters/useFiltersStore.hook';
import { FiltersDataContext } from '../FiltersData/FiltersDataContext.context';
import { useFiltersDataContextValue } from '../FiltersData/useFiltersDataContextValue.hook';
import { useGetTableData } from './data/selectors/useGetTableData.hook';
import { useDataStore } from './data/useDataStore.hook';
import { useTableDataContextValue } from './data/useTableDataContextValue.hook';
import { TableDataContext } from './TableDataContext.context';

vi.mock(
  '#ui/components/Table/contexts/TableConfig/expansion/selectors/useGetTableHasSingleRowSubtotals.hook',
  () => ({ useGetTableHasSingleRowSubtotals: () => undefined }),
);

type WrapperProps = {
  readonly children: ReactNode;
};

const filtersDataStore = createMockStore({
  status: {
    data: ['Paid'],
    error: undefined,
    hasMore: false,
    isLoading: false,
    isLoadingMore: false,
    totalLoadedRows: 1,
    totalRows: 1,
  },
});

const dataStore = createMockStore({
  data: [{ id: 1 }],
  error: undefined,
  hasMore: true,
  isLoading: false,
  isLoadingMore: false,
  totalLoadedRows: 1,
  totalRows: 2,
});

const filtersContextValue: FiltersDataContextValue = {
  filtersDataStore: filtersDataStore as never,
};

const tableDataContextValue: TableDataContextValue<{ readonly id: number }> = {
  dataStore: dataStore as never,
};

const FiltersWrapper = ({ children }: WrapperProps) =>
  createElement(FiltersDataContext, { value: filtersContextValue }, children);

const TableDataWrapper = ({ children }: WrapperProps) =>
  createElement(
    TableDataContext,
    { value: tableDataContextValue as never },
    children,
  );

describe('table data and filters hooks', () => {
  it('returns the filters-data context and selected filter state', () => {
    expect(
      renderHook(() => useFiltersDataContextValue(), {
        wrapper: FiltersWrapper,
      }).result.current,
    ).toBe(filtersContextValue);
    expect(
      renderHook(() => useGetFilterData('status'), { wrapper: FiltersWrapper })
        .result.current,
    ).toEqual({
      data: ['Paid'],
      error: undefined,
      hasMore: false,
      isLoading: false,
      isLoadingMore: false,
      totalLoadedRows: 1,
      totalRows: 1,
    });
  });

  it('subscribes to filters-store changes', () => {
    const { result } = renderHook(
      () => useFiltersStore<string[]>((state) => state.status?.data ?? []),
      {
        wrapper: FiltersWrapper,
      },
    );

    act(() => {
      filtersDataStore.set({
        status: {
          data: ['Paid', 'Pending'],
          error: undefined,
          hasMore: false,
          isLoading: false,
          isLoadingMore: false,
          totalLoadedRows: 2,
          totalRows: 2,
        },
      });
    });

    expect(result.current).toEqual(['Paid', 'Pending']);
  });

  it('returns the table-data context and selected table rows', () => {
    expect(
      renderHook(() => useTableDataContextValue(), {
        wrapper: TableDataWrapper,
      }).result.current,
    ).toBe(tableDataContextValue);
    expect(
      renderHook(() => useGetTableData<{ readonly id: number }>(), {
        wrapper: TableDataWrapper,
      }).result.current,
    ).toEqual([{ id: 1 }]);
  });

  it('subscribes to table-data store changes', () => {
    const { result } = renderHook(() => useDataStore((state) => state.data), {
      wrapper: TableDataWrapper,
    });

    act(() => {
      dataStore.set({
        data: [{ id: 1 }, { id: 2 }],
      });
    });

    expect(result.current).toEqual([{ id: 1 }, { id: 2 }]);
  });
});
