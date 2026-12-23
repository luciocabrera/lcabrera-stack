// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import type {
  VirtualListDataStoreState,
  VirtualListState,
} from '../../VirtualList.types';
import type { VirtualListContextValue } from '../VirtualListContext.types';

import { VirtualListContext } from '../VirtualListContext.context';
import { useFetchMore } from './actions/useFetchMore.hook';
import { usePickActiveOption } from './actions/usePickActiveOption.hook';
import { useToggleOption } from './actions/useToggleOption.hook';
import { useToggleSelectAll } from './actions/useToggleSelectAll.hook';
import { useGetContentMode } from './selectors/useGetContentMode.hook';
import { useGetFilteredOptions } from './selectors/useGetFilteredOptions.hook';
import { useGetHasMore } from './selectors/useGetHasMore.hook';
import { useGetIsAllSelected } from './selectors/useGetIsAllSelected.hook';
import { useGetIsLoadingOptions } from './selectors/useGetIsLoadingOptions.hook';
import { useGetLoadedCount } from './selectors/useGetLoadedCount.hook';
import { useGetSelectedCount } from './selectors/useGetSelectedCount.hook';
import { useGetSelectedValues } from './selectors/useGetSelectedValues.hook';
import { useGetShouldShowSelectAll } from './selectors/useGetShouldShowSelectAll.hook';
import { useGetTotalCount } from './selectors/useGetTotalCount.hook';
import { useGetTotalItems } from './selectors/useGetTotalItems.hook';

type SetupArgs = {
  readonly context?: Partial<VirtualListContextValue>;
  readonly dataState?: Partial<VirtualListDataStoreState>;
  readonly listState?: Partial<VirtualListState>;
};

type WrapperProps = {
  readonly children: ReactNode;
};

const setup = ({
  context = {},
  dataState = {},
  listState = {},
}: SetupArgs = {}) => {
  const listStore = createMockStore<VirtualListState>({
    activeIndex: -1,
    hasCheckboxes: true,
    hasFetchInitial: false,
    hasFetchMore: false,
    hasSelectAll: true,
    isTopAttached: false,
    listboxId: 'listbox-id',
    listFilterMode: 'all',
    listMaxHeight: '18.75rem',
    searchTerm: '',
    shouldFillHeight: false,
    shouldShowLoadedCount: true,
    ...listState,
  });
  const dataStore = createMockStore<VirtualListDataStoreState>({
    contentMode: 'list',
    data: ['apple', 'banana', 'cherry'],
    filteredOptions: ['apple', 'banana', 'cherry'],
    hasMore: true,
    isAllSelected: false,
    isLoading: false,
    isLoadingMore: false,
    selectedValues: ['banana'],
    shouldShowSelectAll: true,
    totalCount: 10,
    totalItems: 4,
    ...dataState,
  });
  const onChange = vi.fn();
  const contextValue: VirtualListContextValue = {
    dataStore: dataStore as never,
    listStore: listStore as never,
    onChange,
    searchInputRef: { current: document.createElement('input') },
    ...context,
  };
  const wrapper = ({ children }: WrapperProps) =>
    createElement(VirtualListContext, { value: contextValue }, children);

  return { contextValue, dataStore, onChange, wrapper };
};

describe('VirtualList data hooks', () => {
  it('exposes the mirror slices through the selectors', () => {
    const { wrapper } = setup();

    expect(renderHook(() => useGetHasMore(), { wrapper }).result.current).toBe(
      true,
    );
    expect(
      renderHook(() => useGetIsLoadingOptions(), { wrapper }).result.current,
    ).toBe(false);
    expect(
      renderHook(() => useGetLoadedCount(), { wrapper }).result.current,
    ).toBe(3);
    expect(
      renderHook(() => useGetSelectedCount(), { wrapper }).result.current,
    ).toBe(1);
    expect(
      renderHook(() => useGetSelectedValues(), { wrapper }).result.current,
    ).toEqual(['banana']);
    expect(
      renderHook(() => useGetTotalCount(), { wrapper }).result.current,
    ).toBe(10);
  });

  it('exposes the pre-computed derived slices through the selectors', () => {
    const { wrapper } = setup();

    expect(
      renderHook(() => useGetContentMode(), { wrapper }).result.current,
    ).toBe('list');
    expect(
      renderHook(() => useGetFilteredOptions(), { wrapper }).result.current,
    ).toEqual(['apple', 'banana', 'cherry']);
    expect(
      renderHook(() => useGetIsAllSelected(), { wrapper }).result.current,
    ).toBe(false);
    expect(
      renderHook(() => useGetShouldShowSelectAll(), { wrapper }).result.current,
    ).toBe(true);
    expect(
      renderHook(() => useGetTotalItems(), { wrapper }).result.current,
    ).toBe(4);
  });

  it('reports loading options while a page fetch is in flight', () => {
    const { wrapper } = setup({ dataState: { isLoadingMore: true } });

    expect(
      renderHook(() => useGetIsLoadingOptions(), { wrapper }).result.current,
    ).toBe(true);
  });

  it('emits the toggled selection through onChange', () => {
    const { onChange, wrapper } = setup();
    const toggleOption = renderHook(() => useToggleOption(), { wrapper }).result
      .current;

    act(() => {
      toggleOption('apple');
    });

    expect(onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['banana', 'apple'],
    });

    act(() => {
      toggleOption('banana');
    });

    expect(onChange).toHaveBeenLastCalledWith({ type: 'select', values: [] });
  });

  it('emits select-all and deselect-all filters from the stored derived state', () => {
    const { onChange, wrapper } = setup({
      dataState: { filteredOptions: ['banana'], selectedValues: [] },
    });
    const toggleSelectAll = renderHook(() => useToggleSelectAll(), { wrapper })
      .result.current;

    act(() => {
      toggleSelectAll();
    });

    expect(onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['banana'],
    });

    const allSelected = setup({
      dataState: {
        filteredOptions: ['banana'],
        isAllSelected: true,
        selectedValues: ['banana', 'cherry'],
      },
    });
    const deselectAll = renderHook(() => useToggleSelectAll(), {
      wrapper: allSelected.wrapper,
    }).result.current;

    act(() => {
      deselectAll();
    });

    expect(allSelected.onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['cherry'],
    });
  });

  it('invokes the fetch-more callback only when provided', () => {
    const onFetchMore = vi.fn();
    const { wrapper } = setup({ context: { onFetchMore } });
    const fetchMore = renderHook(() => useFetchMore(), { wrapper }).result
      .current;

    act(() => {
      fetchMore();
    });

    expect(onFetchMore).toHaveBeenCalledTimes(1);

    const withoutCallback = setup();
    const noopFetchMore = renderHook(() => useFetchMore(), {
      wrapper: withoutCallback.wrapper,
    }).result.current;

    expect(() => {
      noopFetchMore();
    }).not.toThrow();
  });

  it.each([
    { activeIndex: 0, values: ['apple', 'banana', 'cherry'] },
    { activeIndex: 1, values: ['banana', 'apple'] },
    { activeIndex: 2, values: [] },
  ])('picks the active row of a checkbox list: %o', (args) => {
    const { activeIndex, values } = args;
    const { onChange, wrapper } = setup({ listState: { activeIndex } });

    renderHook(() => usePickActiveOption(), { wrapper }).result.current();

    expect(onChange).toHaveBeenCalledTimes(1);
    const filter = onChange.mock.calls[0]?.[0];
    expect(new Set(filter.values)).toEqual(new Set(values));
  });

  it('picks the first row itself when there is no Select All row', () => {
    const { onChange, wrapper } = setup({
      dataState: { shouldShowSelectAll: false },
      listState: { activeIndex: 0 },
    });

    renderHook(() => usePickActiveOption(), { wrapper }).result.current();

    expect(onChange.mock.calls[0]?.[0].values).toContain('apple');
    expect(onChange.mock.calls[0]?.[0].values).not.toContain('cherry');
  });

  it('keeps the value when the selected row of a single-choice list is picked', () => {
    const { onChange, wrapper } = setup({
      dataState: { shouldShowSelectAll: false },
      listState: { activeIndex: 1, hasCheckboxes: false },
    });

    renderHook(() => usePickActiveOption(), { wrapper }).result.current();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['banana'],
    });
  });

  it('picks another row of a single-choice list', () => {
    const { onChange, wrapper } = setup({
      dataState: { selectedValues: [], shouldShowSelectAll: false },
      listState: { activeIndex: 2, hasCheckboxes: false },
    });

    renderHook(() => usePickActiveOption(), { wrapper }).result.current();

    expect(onChange).toHaveBeenCalledWith({
      type: 'select',
      values: ['cherry'],
    });
  });

  it.each([
    { dataState: { isLoading: true }, listState: { activeIndex: 0 } },
    { dataState: { isLoadingMore: true }, listState: { activeIndex: 1 } },
    { dataState: {}, listState: { activeIndex: -1 } },
    { dataState: {}, listState: { activeIndex: 9 } },
  ])('picks nothing: %o', (args) => {
    const { onChange, wrapper } = setup(args);

    renderHook(() => usePickActiveOption(), { wrapper }).result.current();

    expect(onChange).not.toHaveBeenCalled();
  });
});
