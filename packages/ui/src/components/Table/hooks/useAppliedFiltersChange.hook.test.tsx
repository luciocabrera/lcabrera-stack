// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { ColumnFiltersState } from '../Table.types';

import { TableConfigProvider } from '../contexts/TableConfig/TableConfigContext.provider';
import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useAppliedFiltersChange } from './useAppliedFiltersChange.hook';

const FIRST: ColumnFiltersState = {
  city: { operator: 'contains', type: 'text', value: 'vigo' },
};
const SECOND: ColumnFiltersState = {
  city: { operator: 'contains', type: 'text', value: 'lugo' },
};

const renderSubject = () => {
  const onChange = vi.fn();
  const { result } = renderHook(
    () => {
      useAppliedFiltersChange(onChange);

      return useTableConfigContextValue().columnsStore;
    },
    {
      wrapper: ({ children }) => (
        <TableConfigProvider columnsState={{ columnFilters: FIRST }}>
          {children}
        </TableConfigProvider>
      ),
    },
  );

  return { columnsStore: result.current, onChange };
};

afterEach(cleanup);

describe('useAppliedFiltersChange', () => {
  it('gives the filters before and after each change', () => {
    const { columnsStore, onChange } = renderSubject();

    act(() => {
      columnsStore.set({ columnFilters: SECOND });
      columnsStore.set({ columnFilters: {} });
    });

    expect(onChange.mock.calls).toStrictEqual([
      [{ applied: FIRST, next: SECOND }],
      [{ applied: SECOND, next: {} }],
    ]);
  });

  it('stays quiet when something else in the store changes', () => {
    const { columnsStore, onChange } = renderSubject();

    act(() => {
      columnsStore.set({ columnOrder: ['city'] });
    });

    expect(onChange).not.toHaveBeenCalled();
  });
});
