import { describe, expect, it } from 'vite-plus/test';

import { getSelectedIndex } from './getSelectedIndex.util';

const filteredOptions = ['a', 'b', 'c'];

describe('getSelectedIndex', () => {
  it.each([
    { expected: 1, selectedValues: ['c', 'b'], shouldShowSelectAll: false },
    { expected: 2, selectedValues: ['b'], shouldShowSelectAll: true },
    { expected: -1, selectedValues: [], shouldShowSelectAll: false },
    { expected: -1, selectedValues: ['z'], shouldShowSelectAll: true },
  ])('resolves %o', ({ expected, ...args }) => {
    expect(getSelectedIndex({ filteredOptions, ...args })).toBe(expected);
  });
});
