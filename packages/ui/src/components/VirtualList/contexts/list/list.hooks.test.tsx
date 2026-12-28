// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createElement, useRef } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createMockStore } from '#ui/utils/tests/createMockStore.util';

import type {
  VirtualListDataStoreState,
  VirtualListState,
} from '../../VirtualList.types';
import type { VirtualListContextValue } from '../VirtualListContext.types';

import { useVirtualListContextValue } from '../useVirtualListContextValue.hook';
import { VirtualListContext } from '../VirtualListContext.context';
import { useActivateSelectedOption } from './actions/useActivateSelectedOption.hook';
import { useClearSearch } from './actions/useClearSearch.hook';
import { useFocusSearch } from './actions/useFocusSearch.hook';
import { useSetActiveIndex } from './actions/useSetActiveIndex.hook';
import { useSetListFilterMode } from './actions/useSetListFilterMode.hook';
import { useSetSearchTerm } from './actions/useSetSearchTerm.hook';
import { useGetActiveIndex } from './selectors/useGetActiveIndex.hook';
import { useGetHasCheckboxes } from './selectors/useGetHasCheckboxes.hook';
import { useGetHasFetchMore } from './selectors/useGetHasFetchMore.hook';
import { useGetIsActiveOption } from './selectors/useGetIsActiveOption.hook';
import { useGetIsTopAttached } from './selectors/useGetIsTopAttached.hook';
import { useGetLabelId } from './selectors/useGetLabelId.hook';
import { useGetListboxId } from './selectors/useGetListboxId.hook';
import { useGetListFilterMode } from './selectors/useGetListFilterMode.hook';
import { useGetListMaxHeight } from './selectors/useGetListMaxHeight.hook';
import { useGetOptionAvatar } from './selectors/useGetOptionAvatar.hook';
import { useGetSearchInputName } from './selectors/useGetSearchInputName.hook';
import { useGetSearchTerm } from './selectors/useGetSearchTerm.hook';
import { useGetShouldFillHeight } from './selectors/useGetShouldFillHeight.hook';
import { useGetShouldShowLoadedCount } from './selectors/useGetShouldShowLoadedCount.hook';

type SetupArgs = {
  readonly listState?: Partial<VirtualListState>;
};

type WrapperProps = {
  readonly children: ReactNode;
};

const setup = ({ listState = {} }: SetupArgs = {}) => {
  const listStore = createMockStore<VirtualListState>({
    activeIndex: -1,
    hasCheckboxes: true,
    hasFetchInitial: false,
    hasFetchMore: true,
    hasSelectAll: true,
    isTopAttached: false,
    listboxId: 'listbox-id',
    listFilterMode: 'all',
    listMaxHeight: '18.75rem',
    name: 'fruit-search',
    searchTerm: '',
    shouldFillHeight: false,
    shouldShowLoadedCount: true,
    ...listState,
  });
  const dataStore = createMockStore<VirtualListDataStoreState>({
    contentMode: 'list',
    data: ['apple', 'banana', 'cherry'],
    filteredOptions: ['apple', 'banana', 'cherry'],
    hasMore: false,
    isAllSelected: false,
    isLoading: false,
    isLoadingMore: false,
    selectedValues: ['banana'],
    shouldShowSelectAll: true,
    totalItems: 4,
  });
  const contextValue: VirtualListContextValue = {
    dataStore: dataStore as never,
    listStore: listStore as never,
    onChange: vi.fn(),
    searchInputRef: { current: document.createElement('input') },
  };
  const wrapper = ({ children }: WrapperProps) =>
    createElement(VirtualListContext, { value: contextValue }, children);

  return { contextValue, dataStore, listStore, wrapper };
};

describe('VirtualList list hooks', () => {
  it('returns the list context value and throws outside the provider', () => {
    const { contextValue, wrapper } = setup();

    expect(
      renderHook(() => useVirtualListContextValue(), { wrapper }).result
        .current,
    ).toBe(contextValue);
    expect(() => renderHook(() => useVirtualListContextValue())).toThrow(
      'useVirtualListContextValue must be used within VirtualListProvider',
    );
  });

  it('exposes the config slices through the selectors', () => {
    const { wrapper } = setup();

    expect(
      renderHook(() => useGetHasCheckboxes(), { wrapper }).result.current,
    ).toBe(true);
    expect(
      renderHook(() => useGetHasFetchMore(), { wrapper }).result.current,
    ).toBe(true);
    expect(
      renderHook(() => useGetListMaxHeight(), { wrapper }).result.current,
    ).toBe('18.75rem');
    expect(
      renderHook(() => useGetSearchInputName(), { wrapper }).result.current,
    ).toBe('fruit-search');
    expect(
      renderHook(() => useGetShouldFillHeight(), { wrapper }).result.current,
    ).toBe(false);
    expect(
      renderHook(() => useGetIsTopAttached(), { wrapper }).result.current,
    ).toBe(false);
    expect(
      renderHook(() => useGetIsTopAttached(), {
        wrapper: setup({ listState: { isTopAttached: true } }).wrapper,
      }).result.current,
    ).toBe(true);

    expect(
      renderHook(() => useGetShouldShowLoadedCount(), {
        wrapper: setup({ listState: { shouldShowLoadedCount: false } }).wrapper,
      }).result.current,
    ).toBe(false);

    const withoutCheckboxes = setup({ listState: { hasCheckboxes: false } });

    expect(
      renderHook(() => useGetHasCheckboxes(), {
        wrapper: withoutCheckboxes.wrapper,
      }).result.current,
    ).toBe(false);
  });

  it('exposes the UI slices and reacts to store updates', () => {
    const { listStore, wrapper } = setup();
    const { result } = renderHook(
      () => ({
        listFilterMode: useGetListFilterMode(),
        searchTerm: useGetSearchTerm(),
      }),
      { wrapper },
    );

    expect(result.current).toEqual({ listFilterMode: 'all', searchTerm: '' });

    act(() => {
      listStore.set({ searchTerm: 'ban' });
    });

    expect(result.current.searchTerm).toBe('ban');
  });

  it('updates the search term and recomputes the derived list state', () => {
    const { dataStore, listStore, wrapper } = setup();
    const setSearchTerm = renderHook(() => useSetSearchTerm(), { wrapper })
      .result.current;

    act(() => {
      setSearchTerm('an');
    });

    expect(listStore.get().searchTerm).toBe('an');
    expect(dataStore.get().filteredOptions).toEqual(['banana']);
    expect(dataStore.get().isAllSelected).toBe(true);
    expect(dataStore.get().shouldShowSelectAll).toBe(false);
    expect(dataStore.get().totalItems).toBe(1);
  });

  it('clears the search term and restores the derived list state', () => {
    const { dataStore, listStore, wrapper } = setup({
      listState: { searchTerm: 'an' },
    });
    const clearSearch = renderHook(() => useClearSearch(), { wrapper }).result
      .current;

    act(() => {
      clearSearch();
    });

    expect(listStore.get().searchTerm).toBe('');
    expect(dataStore.get().filteredOptions).toEqual([
      'apple',
      'banana',
      'cherry',
    ]);
    expect(dataStore.get().totalItems).toBe(4);
  });

  it('switches the filter mode and recomputes the derived list state', () => {
    const { dataStore, listStore, wrapper } = setup();
    const setListFilterMode = renderHook(() => useSetListFilterMode(), {
      wrapper,
    }).result.current;

    act(() => {
      setListFilterMode('selected');
    });

    expect(listStore.get().listFilterMode).toBe('selected');
    expect(dataStore.get().filteredOptions).toEqual(['banana']);
    expect(dataStore.get().contentMode).toBe('list');
  });

  it('exposes the ids that tie the search box, the list and the label', () => {
    const { wrapper } = setup({ listState: { labelId: 'label-id' } });

    expect(
      renderHook(
        () => ({ labelId: useGetLabelId(), listboxId: useGetListboxId() }),
        { wrapper },
      ).result.current,
    ).toEqual({ labelId: 'label-id', listboxId: 'listbox-id' });
  });

  it('finds the avatar of an option by its label', () => {
    const avatar = { src: '/apple.webp' };
    const { wrapper } = setup({
      listState: { avatars: new Map([['apple', avatar]]) },
    });
    const readAvatars = (args: Pick<ReturnType<typeof setup>, 'wrapper'>) =>
      renderHook(
        () => [
          useGetOptionAvatar('apple'),
          useGetOptionAvatar('banana'),
          useGetOptionAvatar(undefined),
        ],
        args,
      ).result.current;

    expect(readAvatars({ wrapper })).toEqual([avatar, undefined, undefined]);
    expect(readAvatars({ wrapper: setup().wrapper })).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('moves the active option', () => {
    const { wrapper } = setup();
    const { result } = renderHook(
      () => ({
        activeIndex: useGetActiveIndex(),
        isFirstActive: useGetIsActiveOption(0),
        isThirdActive: useGetIsActiveOption(2),
        setActiveIndex: useSetActiveIndex(),
      }),
      { wrapper },
    );

    act(() => {
      result.current.setActiveIndex(2);
    });

    expect(result.current).toMatchObject({
      activeIndex: 2,
      isFirstActive: false,
      isThirdActive: true,
    });
  });

  it('activates the selected option, or none without a selection', () => {
    const { dataStore, listStore, wrapper } = setup();
    const activateSelectedOption = renderHook(
      () => useActivateSelectedOption(),
      { wrapper },
    ).result.current;

    activateSelectedOption();
    expect(listStore.get().activeIndex).toBe(2);

    dataStore.set({ selectedValues: [] });
    activateSelectedOption();
    expect(listStore.get().activeIndex).toBe(-1);
  });

  it('activates the first match of a search and none once it is cleared', () => {
    const { listStore, wrapper } = setup();
    const { result } = renderHook(
      () => ({
        clearSearch: useClearSearch(),
        setSearchTerm: useSetSearchTerm(),
      }),
      { wrapper },
    );

    act(() => {
      result.current.setSearchTerm('an');
    });
    expect(listStore.get().activeIndex).toBe(0);

    act(() => {
      result.current.clearSearch();
    });
    expect(listStore.get().activeIndex).toBe(-1);
  });

  it('activates nothing after switching the filter mode', () => {
    const { listStore, wrapper } = setup({ listState: { activeIndex: 2 } });
    const setListFilterMode = renderHook(() => useSetListFilterMode(), {
      wrapper,
    }).result.current;

    act(() => {
      setListFilterMode('selected');
    });

    expect(listStore.get().activeIndex).toBe(-1);
  });

  it('focuses the search box without scrolling', () => {
    const { contextValue, wrapper } = setup();
    const { searchInputRef } = contextValue;
    const focus = vi.spyOn(HTMLInputElement.prototype, 'focus');
    const focusSearch = renderHook(() => useFocusSearch(), { wrapper }).result
      .current;

    focusSearch();
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(focus.mock.contexts[0]).toBe(searchInputRef.current);
    focus.mockRestore();
  });

  it('does nothing without a search box to focus', () => {
    const { contextValue } = setup();
    const { current: input } = renderHook(() => useRef<HTMLInputElement>(null))
      .result.current;
    expect(input).toBeNull();

    const focusSearch = renderHook(() => useFocusSearch(), {
      wrapper: ({ children }: WrapperProps) =>
        createElement(
          VirtualListContext,
          { value: { ...contextValue, searchInputRef: { current: input } } },
          children,
        ),
    }).result.current;

    expect(focusSearch).not.toThrow();
  });
});
