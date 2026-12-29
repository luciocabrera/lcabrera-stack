// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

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
});
