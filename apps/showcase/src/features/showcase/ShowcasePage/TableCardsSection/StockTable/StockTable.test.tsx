// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { StockTable } from './StockTable.component';
import { STOCK_COLUMNS } from './StockTable.constants';

const FOLDING_CHAIR =
  'Folding chair with a name that takes several lines of a card';

const readCell = (cell: Element) => {
  const [input] = cell.querySelectorAll(':scope input');

  return `${input?.getAttribute('aria-label') ?? ''}${cell.textContent}`;
};

const containerClass = () =>
  screen.getByTestId('table-scroll-container').className;

beforeEach(() => {
  const Stub = createRoutesStub([{ Component: StockTable, path: '/' }]);

  render(<Stub />);
});

afterEach(cleanup);

describe('StockTable', () => {
  it('shows a card for each item, without the lines that have no value', () => {
    const table = screen.getByRole('table', { name: 'Stock' });

    expect(
      [...table.querySelectorAll(':scope > tbody > tr')].map((row) => [
        row.querySelectorAll(':scope circle').length,
        ...[...row.querySelectorAll(':scope > td')].map((cell) =>
          readCell(cell),
        ),
      ]),
    ).toStrictEqual([
      [
        0,
        'Lamp',
        'Sold out',
        '',
        'Count0',
        'Fragile: NoFragile',
        'ShelfWaiting for a shelf',
        'ChangesOrderMoveRetire',
        'Open',
      ],
      [
        1,
        'Vase',
        'In stock',
        'SupplierNorth Glass',
        'Count12',
        'Fragile: YesFragile',
        'ShelfA 12',
        'ChangesOrderMoveRetire',
        'Open',
      ],
      [
        0,
        FOLDING_CHAIR,
        'In stock',
        '',
        'Count3',
        'Fragile: NoFragile',
        'ShelfB 4',
        'ChangesOrderMoveRetire',
        'Open',
      ],
    ]);
    expect(
      within(table)
        .getAllByTestId('table-header-label')
        .map((label) => label.textContent),
    ).toStrictEqual([
      'Item',
      'Status',
      'Supplier',
      'Count',
      'Fragile',
      'Shelf',
      'Changes',
    ]);
    expect(
      within(table).getByRole('columnheader', { name: 'Actions' }),
    ).toBeTruthy();
  });

  it('names each button after its item', () => {
    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toStrictEqual(
      ['Lamp', 'Vase', FOLDING_CHAIR].flatMap((name) =>
        ['Order', 'Move', 'Retire', 'Open'].map((text) => `${text} ${name}`),
      ),
    );
  });

  it('changes the width with the picked one, and ignores one it does not offer', () => {
    const select = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Cards below',
    });

    expect(select.value).toBe('40rem');
    expect(
      [...select.options].map(({ label, value }) => [label, value]),
    ).toStrictEqual([
      ['40rem', '40rem'],
      ['48rem', '48rem'],
      ['56rem', '56rem'],
      ['64rem', '64rem'],
    ]);

    const before = containerClass();

    fireEvent.change(select, { target: { value: '48rem' } });
    expect(select.value).toBe('48rem');

    const picked = containerClass();

    expect(picked).not.toBe(before);

    fireEvent.change(select, { target: { value: 'wide' } });
    expect(containerClass()).toBe(picked);
  });

  it('offers no filter on the column that holds only buttons', () => {
    expect(
      STOCK_COLUMNS.filter(({ isFilterable }) => isFilterable === false).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['changes']);
  });
});
