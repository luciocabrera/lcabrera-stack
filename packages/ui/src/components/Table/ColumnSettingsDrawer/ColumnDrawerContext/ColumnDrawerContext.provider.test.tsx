// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { TableConfigProvider } from '../../contexts/TableConfig/TableConfigContext.provider';
import { useTableConfigContextValue } from '../../contexts/TableConfig/useTableConfigContextValue.hook';
import { ColumnDrawerProvider } from './ColumnDrawerContext.provider';
import { useColumnDrawerContextValue } from './useColumnDrawerContextValue.hook';

const contains = (value: string): ColumnFilter => ({
  operator: 'contains',
  type: 'text',
  value,
});

const renderSubject = () =>
  renderHook(
    () => ({
      drawer: useColumnDrawerContextValue().columnStore,
      table: useTableConfigContextValue().columnsStore,
    }),
    {
      wrapper: ({ children }) => (
        <TableConfigProvider<Record<string, unknown>>
          columnsState={{
            columnFilters: { city: contains('vigo') },
            columns: [{ key: 'city', label: 'City' }],
          }}
          metaState={{ columnSelectedKey: 'city' }}
        >
          <ColumnDrawerProvider>{children}</ColumnDrawerProvider>
        </TableConfigProvider>
      ),
    },
  ).result.current;

afterEach(cleanup);

describe('ColumnDrawerProvider', () => {
  it('follows a filter changed outside the drawer', () => {
    const { drawer, table } = renderSubject();

    act(() => {
      table.set({ columnFilters: { city: contains('lugo') } });
    });

    expect(drawer.get().columnFilter).toStrictEqual(contains('lugo'));
  });

  it('keeps a filter edited in the drawer', () => {
    const { drawer, table } = renderSubject();

    act(() => {
      drawer.set({ columnFilter: contains('ourense') });
      table.set({ columnFilters: { city: contains('lugo') } });
    });

    expect(drawer.get().columnFilter).toStrictEqual(contains('ourense'));
  });
});
