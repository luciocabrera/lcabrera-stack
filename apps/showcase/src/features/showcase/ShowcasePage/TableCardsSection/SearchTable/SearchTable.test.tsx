// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { SearchTable } from './SearchTable.component';

const searchFor = (text: string) => {
  const box = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Item' });

  fireEvent.change(box, { target: { value: text } });
  fireEvent.keyDown(box, { key: 'Enter' });

  return box;
};

const readItems = () =>
  within(screen.getByRole('table', { name: 'Items to search' }))
    .queryAllByRole('button', { name: /^Open / })
    .map((button) => button.getAttribute('aria-label'));

beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: vi.fn(),
    showPopover: vi.fn(),
  });
});

afterEach(cleanup);

describe('SearchTable', () => {
  it('finds a sold-out item once the reader includes those, and keeps the search', () => {
    const Stub = createRoutesStub([{ Component: SearchTable, path: '/' }]);

    render(<Stub />);

    const box = searchFor('lamp');

    expect(box.placeholder).toBe('Lamp, vase');
    expect(readItems()).toStrictEqual([]);
    expect(
      screen.getByText('This list shows the items in stock.'),
    ).not.toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'Include sold-out items' }),
    );

    expect(readItems()).toStrictEqual(['Open Lamp']);
    expect(box.value).toBe('lamp');

    searchFor('piano');

    expect(
      screen.getByText('Check the spelling, or clear the search.'),
    ).not.toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Include sold-out items' }),
    ).toBeNull();
  });

  it('opens the settings of a column from its menu', () => {
    const Stub = createRoutesStub([{ Component: SearchTable, path: '/' }]);

    render(<Stub />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Item column actions' }),
    );

    expect(screen.getByText('Manage Column')).not.toBeNull();
  });

  it('filters by status and by the day of the last count', () => {
    const Stub = createRoutesStub([{ Component: SearchTable, path: '/' }]);

    render(<Stub />);
    searchFor('lamp');
    fireEvent.click(
      screen.getByRole('button', { name: 'Include sold-out items' }),
    );
    searchFor('');

    const status = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Status',
    });
    expect([...status.options].map(({ text }) => text)).toStrictEqual([
      'All',
      'In stock',
      'Sold out',
    ]);

    const soldOut = within(status).getByRole<HTMLOptionElement>('option', {
      name: 'Sold out',
    });
    fireEvent.change(status, { target: { value: soldOut.value } });
    expect(readItems()).toStrictEqual(['Open Lamp']);
    fireEvent.change(status, { target: { value: 'all' } });

    const [from, to] = ['Counted from', 'Counted to'].map((label) =>
      screen.getByLabelText(label),
    );
    const showItemsOf = ({ end, start }: Record<'end' | 'start', string>) => {
      fireEvent.input(from as HTMLElement, { target: { value: start } });
      fireEvent.input(to as HTMLElement, { target: { value: end } });
      fireEvent.blur(to as HTMLElement);

      return readItems();
    };

    expect(
      showItemsOf({ end: '2026-10-05', start: '2026-10-05' }),
    ).toStrictEqual(['Open Lamp']);
    expect(
      showItemsOf({ end: '2026-11-16', start: '2026-11-16' }),
    ).toStrictEqual(['Open Vase']);
    expect(
      showItemsOf({ end: '2026-12-01', start: '2026-12-01' }),
    ).toHaveLength(1);
  });
});
