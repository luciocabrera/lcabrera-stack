// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';

import { useSetColumnsSortings } from './useSetColumnsSortings.hook';

const { drawerColumnsStore } = vi.hoisted(() => ({
  drawerColumnsStore: { set: vi.fn() },
}));

vi.mock('../useTableDrawerContextValue.hook', () => ({
  useTableDrawerContextValue: () => ({ columnsStore: drawerColumnsStore }),
}));

describe('useSetColumnsSortings', () => {
  beforeEach(() => {
    drawerColumnsStore.set.mockClear();
  });

  it('stores the sorting state but drops the non-sortable actions column', () => {
    const { result } = renderHook(() => useSetColumnsSortings());

    const sorting: SortingState = [
      { columnKey: 'name', direction: 'asc' },
      { columnKey: 'actions' },
      { columnKey: 'createdAt', direction: 'desc' },
    ];

    act(() => {
      result.current(sorting);
    });

    expect(drawerColumnsStore.set).toHaveBeenCalledExactlyOnceWith({
      sorting: [
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'createdAt', direction: 'desc' },
      ],
    });
  });

  it('keeps only the last picked sort key in single mode', () => {
    const { result } = renderHook(() => useSetColumnsSortings(), {
      wrapper: ({ children }) =>
        createElement(
          TablePresentationContext,
          { value: resolveTablePresentation({ sortMode: 'single' }) },
          children,
        ),
    });

    act(() => {
      result.current([
        { columnKey: 'name', direction: 'desc' },
        { columnKey: 'status', direction: 'desc' },
        { columnKey: 'createdAt', direction: 'asc' },
      ]);
    });

    expect(drawerColumnsStore.set).toHaveBeenCalledExactlyOnceWith({
      sorting: [{ columnKey: 'createdAt', direction: 'asc' }],
    });
  });
});
