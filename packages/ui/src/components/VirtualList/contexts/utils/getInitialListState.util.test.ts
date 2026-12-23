import { describe, expect, it } from 'vite-plus/test';

import { getInitialListState } from './getInitialListState.util';

describe('getInitialListState', () => {
  it('mirrors the flags, derives the fetch flags, and defaults the UI fields', () => {
    expect(
      getInitialListState({
        hasCheckboxes: false,
        hasSelectAll: true,
        listboxId: 'listbox-id',
        listMaxHeight: '12rem',
        name: 'country-filter',
        onChange: () => {},
        onFetchMore: () => {},
        shouldFillHeight: false,
      }),
    ).toEqual({
      activeIndex: -1,
      hasCheckboxes: false,
      hasFetchInitial: false,
      hasFetchMore: true,
      hasSelectAll: true,
      isTopAttached: false,
      labelId: undefined,
      listboxId: 'listbox-id',
      listFilterMode: 'all',
      listMaxHeight: '12rem',
      name: 'country-filter',
      searchTerm: '',
      shouldFillHeight: false,
      shouldShowLoadedCount: true,
    });
  });

  it('reports both fetch flags when both callbacks are provided', () => {
    expect(
      getInitialListState({
        hasCheckboxes: true,
        hasSelectAll: false,
        listboxId: 'listbox-id',
        listMaxHeight: '18.75rem',
        onChange: () => {},
        onFetchInitial: () => {},
        onFetchMore: () => {},
        shouldFillHeight: true,
      }),
    ).toEqual({
      activeIndex: -1,
      hasCheckboxes: true,
      hasFetchInitial: true,
      hasFetchMore: true,
      hasSelectAll: false,
      isTopAttached: false,
      labelId: undefined,
      listboxId: 'listbox-id',
      listFilterMode: 'all',
      listMaxHeight: '18.75rem',
      name: undefined,
      searchTerm: '',
      shouldFillHeight: true,
      shouldShowLoadedCount: true,
    });
  });

  it('applies the default flags and layout when only onChange is provided', () => {
    expect(
      getInitialListState({ listboxId: 'listbox-id', onChange: () => {} }),
    ).toEqual({
      activeIndex: -1,
      hasCheckboxes: true,
      hasFetchInitial: false,
      hasFetchMore: false,
      hasSelectAll: true,
      isTopAttached: false,
      labelId: undefined,
      listboxId: 'listbox-id',
      listFilterMode: 'all',
      listMaxHeight: '18.75rem',
      name: undefined,
      searchTerm: '',
      shouldFillHeight: false,
      shouldShowLoadedCount: true,
    });
  });

  it('carries a hidden loaded count through', () => {
    expect(
      getInitialListState({
        listboxId: 'listbox-id',
        onChange: () => {},
        shouldShowLoadedCount: false,
      }).shouldShowLoadedCount,
    ).toBe(false);
  });

  it('carries the top-attached layout flag through', () => {
    expect(
      getInitialListState({
        isTopAttached: true,
        listboxId: 'listbox-id',
        onChange: () => {},
      }).isTopAttached,
    ).toBe(true);
  });

  it('preserves the current UI fields so a config re-sync never clobbers them', () => {
    expect(
      getInitialListState({
        activeIndex: 4,
        listboxId: 'listbox-id',
        listFilterMode: 'selected',
        onChange: () => {},
        searchTerm: 'ban',
      }),
    ).toMatchObject({
      activeIndex: 4,
      listFilterMode: 'selected',
      searchTerm: 'ban',
    });
  });

  it('carries the ids that tie the search box, the list and the label', () => {
    expect(
      getInitialListState({
        labelId: 'label-id',
        listboxId: 'listbox-id',
        onChange: () => {},
      }),
    ).toMatchObject({ labelId: 'label-id', listboxId: 'listbox-id' });
  });
});
