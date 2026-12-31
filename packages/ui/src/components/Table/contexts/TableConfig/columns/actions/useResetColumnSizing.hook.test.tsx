// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import type { ColumnSizingState } from '#ui/components/Table/Table.types';

import { TableConfigProvider } from '../../TableConfigContext.provider';
import { useTableConfigContextValue } from '../../useTableConfigContextValue.hook';
import { useResetColumnSizing } from './useResetColumnSizing.hook';

type Row = { readonly day: string; readonly name: string };

describe('useResetColumnSizing', () => {
  it('measures the first widths while no column is held, and gives one column its own back', () => {
    const { result } = renderHook(
      () => ({
        columnsStore: useTableConfigContextValue<Row>().columnsStore,
        reset: useResetColumnSizing<Row>(),
      }),
      {
        wrapper: ({ children }) => (
          <TableConfigProvider<Row>
            columnsState={{
              columns: [
                { key: 'day', label: 'Day' },
                { key: 'name', label: 'Name' },
              ],
            }}
            initialColumnSizing={
              { day: 90, name: 200 } as ColumnSizingState<Row>
            }
            layout='static'
          >
            {children}
          </TableConfigProvider>
        ),
      },
    );
    const { columnsStore } = result.current;
    const measured: ColumnSizingState<Row>[] = [];

    expect(columnsStore.get().columnSizing).toStrictEqual({
      day: 90,
      name: 200,
    });

    act(() => {
      result.current.reset({
        columnKey: 'name',
        measureWidths: () => {
          measured.push(columnsStore.get().columnSizing);

          return { day: 140, name: 160 } as ColumnSizingState<Row>;
        },
      });
    });

    expect(measured).toStrictEqual([{}]);
    expect(columnsStore.get().columnSizing).toStrictEqual({
      day: 90,
      name: 160,
    });
  });
});
