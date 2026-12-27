// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { isGridEntry } from './isGridEntry.util';

const createElement = (role?: string) => {
  const element = document.createElement('div');
  if (role !== undefined) element.setAttribute('role', role);

  return element;
};

describe('isGridEntry', () => {
  it('accepts the grid itself and its body', () => {
    const grid = createElement('grid');

    expect(isGridEntry({ grid, target: grid })).toBe(true);
    expect(isGridEntry({ grid, target: createElement('rowgroup') })).toBe(true);
  });

  it.each([
    { target: createElement('gridcell'), what: 'a cell' },
    { target: createElement(), what: 'an element with no role' },
    { target: new EventTarget(), what: 'a target that is no element' },
    { target: null, what: 'no target' },
  ])('refuses $what', ({ target }) => {
    expect(isGridEntry({ grid: createElement('grid'), target })).toBe(false);
  });
});
