// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { useResetSorting } from './useResetSorting.hook';

const {
  configColumnsStore,
  drawerColumnsStore,
  setConfigState,
  startingSorting,
} = vi.hoisted(() => {
  let configState: undefined | { readonly sorting?: unknown };

  return {
    configColumnsStore: { get: vi.fn(() => configState) },
    drawerColumnsStore: { set: vi.fn() },
    setConfigState: (next: typeof configState) => {
      configState = next;
    },
    startingSorting: { current: [] as SortingState },
  };
});

vi.mock('#ui/components/Table/hooks/useStartingSorting.hook', () => ({
  useStartingSorting: () => startingSorting.current,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook',
  () => ({
    useTableConfigContextValue: () => ({ columnsStore: configColumnsStore }),
  }),
);

vi.mock('../useTableDrawerContextValue.hook', () => ({
  useTableDrawerContextValue: () => ({ columnsStore: drawerColumnsStore }),
}));

beforeEach(() => {
  setConfigState(undefined);
  startingSorting.current = [];
});

describe('useResetSorting', () => {
  it('restores the sorting from the table config state', () => {
    const sorting: SortingState = [{ columnKey: 'name', direction: 'asc' }];
    setConfigState({ sorting });

    const { result } = renderHook(() => useResetSorting());

    act(() => {
      result.current();
    });

    expect(drawerColumnsStore.set).toHaveBeenCalledExactlyOnceWith({ sorting });
  });

  it('falls back to empty sorting when config state is absent', () => {
    const { result } = renderHook(() => useResetSorting());

    act(() => {
      result.current();
    });

    expect(drawerColumnsStore.set).toHaveBeenCalledExactlyOnceWith({
      sorting: [],
    });
  });

  it('goes back to the starting order of a list that has one', () => {
    setConfigState({ sorting: [{ columnKey: 'name', direction: 'asc' }] });
    startingSorting.current = [{ columnKey: 'day', direction: 'desc' }];

    const { result } = renderHook(() => useResetSorting());

    act(() => {
      result.current();
    });

    expect(drawerColumnsStore.set).toHaveBeenLastCalledWith({
      sorting: [{ columnKey: 'day', direction: 'desc' }],
    });
  });
});
