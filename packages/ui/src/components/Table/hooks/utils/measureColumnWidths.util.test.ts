// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vite-plus/test';

import { measureColumnWidths } from './measureColumnWidths.util';

type Row = { readonly day: string; readonly name: string };

const createCell = (width: number) => {
  const cell = document.createElement('th');
  vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue({
    width,
  } as DOMRect);

  return cell;
};

const createHandle = (widths: readonly number[]) => {
  const row = document.createElement('tr');
  const handle = document.createElement('div');
  row.append(...widths.map((width) => createCell(width)));
  row.lastElementChild?.append(handle);

  return handle;
};

const columnKeys = ['name', 'day'] as const;

describe('measureColumnWidths', () => {
  it('reads the width of every header cell, in the order of the columns', () => {
    expect(
      measureColumnWidths<Row>({
        columnKeys,
        handle: createHandle([120.25, 80]),
      }),
    ).toStrictEqual({ day: 80, name: 120.25 });
  });

  it('leaves out a column that is not laid out or has no cell', () => {
    expect(
      measureColumnWidths<Row>({ columnKeys, handle: createHandle([0]) }),
    ).toStrictEqual({});
  });

  it('reads nothing outside a header row', () => {
    expect(
      measureColumnWidths<Row>({
        columnKeys,
        handle: document.createElement('div'),
      }),
    ).toStrictEqual({});
  });
});
