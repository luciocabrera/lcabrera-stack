import { describe, expect, it } from 'vite-plus/test';

import { isGridAwaitingEntry } from './isGridAwaitingEntry.util';

describe('isGridAwaitingEntry', () => {
  it.each([
    { expected: true, isGridFocused: false, rowKey: undefined },
    { expected: true, isGridFocused: false, rowKey: 'pk:[1]' },
    { expected: true, isGridFocused: true, rowKey: undefined },
    { expected: false, isGridFocused: true, rowKey: 'pk:[1]' },
  ])(
    'answers $expected for focused $isGridFocused and row $rowKey',
    ({ expected, isGridFocused, rowKey }) => {
      expect(isGridAwaitingEntry({ isGridFocused, rowKey })).toBe(expected);
    },
  );
});
