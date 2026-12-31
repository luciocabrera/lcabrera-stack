// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { getShouldApplyCellFocus } from './getShouldApplyCellFocus.util';

const buildGrid = () => {
  const grid = document.createElement('table');
  grid.setAttribute('role', 'grid');

  const body = document.createElement('tbody');
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  const otherCell = document.createElement('td');

  row.append(cell, otherCell);
  body.append(row);
  grid.append(body);
  document.body.append(grid);

  return { cell, grid, otherCell };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('getShouldApplyCellFocus', () => {
  it('applies when nothing holds focus', () => {
    const { cell } = buildGrid();

    expect(getShouldApplyCellFocus({ activeElement: undefined, cell })).toBe(
      true,
    );
  });

  it('applies when focus fell to the document body', () => {
    const { cell } = buildGrid();

    expect(
      getShouldApplyCellFocus({ activeElement: document.body, cell }),
    ).toBe(true);
  });

  it('applies when the grid already holds focus', () => {
    const { cell, grid, otherCell } = buildGrid();

    expect(getShouldApplyCellFocus({ activeElement: grid, cell })).toBe(true);
    expect(getShouldApplyCellFocus({ activeElement: otherCell, cell })).toBe(
      true,
    );
  });

  it('refuses while a menu of the cell is open, wherever the focus is', () => {
    const { cell } = buildGrid();
    const trigger = document.createElement('button');
    const query = vi
      .spyOn(cell, 'querySelector')
      .mockImplementation(() => document.createElement('div'));

    cell.append(trigger);

    expect(getShouldApplyCellFocus({ activeElement: trigger, cell })).toBe(
      false,
    );
    expect(query).toHaveBeenCalledExactlyOnceWith('[popover]:popover-open');
  });

  it('refuses when focus has moved somewhere else on the page', () => {
    const { cell } = buildGrid();
    const outside = document.createElement('button');
    document.body.append(outside);

    expect(getShouldApplyCellFocus({ activeElement: outside, cell })).toBe(
      false,
    );
  });

  it('refuses for a cell that is not inside a grid at all', () => {
    const orphan = document.createElement('td');
    const outside = document.createElement('button');
    document.body.append(outside);

    expect(
      getShouldApplyCellFocus({ activeElement: outside, cell: orphan }),
    ).toBe(false);
  });
});
