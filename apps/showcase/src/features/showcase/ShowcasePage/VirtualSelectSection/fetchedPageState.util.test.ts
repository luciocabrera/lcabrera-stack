import { describe, expect, it } from 'vite-plus/test';

import { fetchedPageState } from './fetchedPageState.util';

const ITEMS = ['a', 'b', 'c'];

describe('fetchedPageState', () => {
  it.each([
    { data: ['a', 'b'], hasMore: true, loadedCount: 2 },
    { data: ITEMS, hasMore: false, loadedCount: 3 },
    { data: ITEMS, hasMore: false, loadedCount: 4 },
  ])(
    'holds the loaded items after $loadedCount of 3',
    ({ data, hasMore, loadedCount }) => {
      expect(fetchedPageState({ items: ITEMS, loadedCount })).toEqual({
        data,
        hasMore,
        isLoading: false,
        isLoadingMore: false,
        totalCount: ITEMS.length,
      });
    },
  );
});
