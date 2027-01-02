// @vitest-environment jsdom

import { afterEach, expect, it, vi } from 'vite-plus/test';

import { measureHeadingWidth } from './measureHeadingWidth.util';

type Seen = { readonly contain: string; readonly css: string };

const CELL_WIDTH = 80;
const ROW_WIDTH = 64;
const NATURAL_WIDTH = 90.25;

const renderCell = () => {
  const cell = document.createElement('th');
  const row = document.createElement('div');
  const label = document.createElement('span');
  const handle = document.createElement('div');
  row.append(label, handle);
  cell.append(row);

  return { cell, handle, row };
};

afterEach(() => {
  vi.restoreAllMocks();
});

it('gives the width of the heading in full with the space around it, and leaves no copy', () => {
  const { cell, handle, row } = renderCell();
  const seen: Seen[] = [];

  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function measure(this: HTMLElement) {
      if (this === cell) return { width: CELL_WIDTH } as DOMRect;
      if (this === row) return { width: ROW_WIDTH } as DOMRect;

      seen.push({
        contain: (this.firstElementChild as HTMLElement).style.contain,
        css: this.style.cssText,
      });

      return {
        width: this.parentElement === cell ? NATURAL_WIDTH : 0,
      } as DOMRect;
    },
  );

  expect(measureHeadingWidth(handle)).toBe(106.25);
  expect(seen).toStrictEqual([
    {
      contain: 'none',
      css: 'position: absolute; visibility: hidden; width: max-content;',
    },
  ]);
  expect(cell.children).toHaveLength(1);
});

it('gives nothing for a handle that is in no header cell', () => {
  const row = document.createElement('div');
  const handle = document.createElement('div');

  expect(measureHeadingWidth(handle)).toBe(0);
  row.append(handle);
  expect(measureHeadingWidth(handle)).toBe(0);
});
