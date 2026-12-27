// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { isKeyboardEntry } from './isKeyboardEntry.util';

const createCell = ({ role = 'gridcell', tabIndex = 0 } = {}) => {
  const cell = document.createElement('div');
  cell.setAttribute('role', role);
  cell.tabIndex = tabIndex;
  document.body.append(cell);
  cell.focus();

  return cell;
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('isKeyboardEntry', () => {
  it('accepts the cell that holds the stop while the grid awaits entry', () => {
    expect(
      isKeyboardEntry({ isAwaitingEntry: true, target: createCell() }),
    ).toBe(true);
  });

  it.each([
    { isAwaitingEntry: false, target: {}, what: 'a grid already entered' },
    { isAwaitingEntry: true, target: { tabIndex: -1 }, what: 'another cell' },
    {
      isAwaitingEntry: true,
      target: { role: 'button' },
      what: 'a control that is no cell',
    },
  ])('refuses $what', ({ isAwaitingEntry, target }) => {
    expect(
      isKeyboardEntry({ isAwaitingEntry, target: createCell(target) }),
    ).toBe(false);
  });

  it('refuses a cell that a pointer focused', () => {
    const cell = createCell();
    vi.spyOn(cell, 'matches').mockImplementation(
      (selector) => !selector.includes(':focus-visible'),
    );

    expect(isKeyboardEntry({ isAwaitingEntry: true, target: cell })).toBe(
      false,
    );
  });
});
