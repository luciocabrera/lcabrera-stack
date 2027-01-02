// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { ResizeTables } from './ResizeTables.component';
import { FILL_COLUMNS, SHARED_COLUMNS } from './ResizeTables.constants';

const PEOPLE = [
  'Robin de Vries',
  'robin@example.com',
  '4',
  'Mar 14, 2026',
  'Sam Okafor',
  'sam@example.com',
  '12',
  'May 2, 2026',
  'Noa Lindqvist',
  'noa@example.com',
  '1',
  'Nov 21, 2026',
];

const LABELS = ['Name', 'Email', 'Loans', 'Joined'];

const TITLES = ['Borrowers', 'Borrowers with a wide name'];

const tableOf = (name: string) => within(screen.getByRole('table', { name }));

beforeEach(() => {
  const Stub = createRoutesStub([{ Component: ResizeTables, path: '/' }]);

  render(<Stub />);
});

afterEach(cleanup);

describe('ResizeTables', () => {
  it('shows three people, in the second table with the name of each field for its cards', () => {
    const [plain, cards] = TITLES.map((title) =>
      tableOf(title)
        .getAllByRole('cell')
        .map(({ textContent }) => textContent),
    );

    expect(plain).toStrictEqual(PEOPLE);
    expect(cards).toStrictEqual(
      PEOPLE.map((text, index) => `${LABELS[index % LABELS.length]}${text}`),
    );
  });

  it.each(TITLES)('gives every column of %s a handle and a menu', (title) => {
    const table = tableOf(title);

    expect(
      table
        .getAllByRole('separator')
        .map((handle) => handle.getAttribute('aria-label')),
    ).toStrictEqual(LABELS.map((label) => `Resize ${label} column`));
    expect(
      LABELS.map((label) =>
        Boolean(
          table.queryByRole('button', { name: `${label} column actions` }),
        ),
      ),
    ).toStrictEqual([true, true, true, true]);
  });

  it('lets only the name of the second table fill it, and resize all the same', () => {
    const [name, ...others] = FILL_COLUMNS;

    expect(name).toStrictEqual({
      ...SHARED_COLUMNS[0],
      isResizable: true,
      isStatic: true,
      width: 'fill',
    });
    expect(others).toStrictEqual(SHARED_COLUMNS.slice(1));
  });

  it('says in the third table that nobody is late', () => {
    const table = tableOf('Overdue borrowers');

    expect(table.getByRole('heading').textContent).toBe('No overdue loans');
    expect(
      table.getByText('Everyone who borrowed a book has brought it back.'),
    ).toBeDefined();
  });

  it('keeps the heading of the numbers on one line', () => {
    expect(
      SHARED_COLUMNS.filter(({ shouldFitLabel }) => shouldFitLabel).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['loans']);
  });
});
