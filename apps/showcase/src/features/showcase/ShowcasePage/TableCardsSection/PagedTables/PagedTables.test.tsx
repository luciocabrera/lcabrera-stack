// @vitest-environment jsdom

import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { PagedTables } from './PagedTables.component';
import { LOAN_COLUMNS_STATE } from './PagedTables.constants';

type Watch = {
  readonly callback: (entries: readonly { isIntersecting: boolean }[]) => void;
  readonly root: unknown;
};

const watched = new Set<Watch>();

class FakeIntersectionObserver {
  readonly #watch: Watch;

  constructor(
    ...[callback, options]: readonly [
      Watch['callback'],
      IntersectionObserverInit?,
    ]
  ) {
    this.#watch = { callback, root: options?.root };
  }

  disconnect() {
    watched.delete(this.#watch);
  }

  observe() {
    watched.add(this.#watch);
  }
}

const reachEnd = () =>
  act(async () => {
    for (const { callback } of watched) callback([{ isIntersecting: true }]);
  });

const rowsOf = (list: string) =>
  within(screen.getByTestId(list))
    .getByTestId('table-body')
    .querySelectorAll(':scope > tr');

beforeEach(async () => {
  watched.clear();
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

  const Stub = createRoutesStub([{ Component: PagedTables, path: '/' }]);

  await act(async () => {
    render(<Stub />);
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('PagedTables', () => {
  it.each(['loans-page', 'loans-box'])(
    'loads %s in pages of 20 until all 50 loans are in',
    async (list) => {
      expect(rowsOf(list)).toHaveLength(20);

      await reachEnd();
      expect(rowsOf(list)).toHaveLength(40);

      await reachEnd();
      expect(rowsOf(list)).toHaveLength(50);
      expect(rowsOf(list)[49]?.textContent).toContain('Book 50');
      expect(watched.size).toBe(0);
    },
  );

  it('scrolls the first list with the page and the second in its own box', () => {
    const box = within(screen.getByTestId('loans-box')).getByTestId(
      'table-scroll-container',
    );

    expect([...watched].map(({ root }) => root)).toStrictEqual([
      undefined,
      box,
    ]);
  });

  it('tells one loan from another by its id', () => {
    expect(
      LOAN_COLUMNS_STATE.columns
        .filter(({ isPrimaryKey }) => isPrimaryKey)
        .map(({ key }) => key),
    ).toStrictEqual(['id']);
  });

  it.each([
    { list: 'loans-page', title: 'Loans' },
    { list: 'loans-box', title: 'Loans in a box' },
  ])('names $list and heads its columns', ({ list, title }) => {
    const table = within(screen.getByTestId(list));

    expect(table.getByRole('table', { name: title })).toBeDefined();
    expect(table.getAllByText(title).length).toBeGreaterThan(0);
    expect(
      table.getAllByRole('columnheader').map(({ textContent }) => textContent),
    ).toStrictEqual(['Id', 'Book', 'Borrower', 'Shelf', 'Due on']);
  });
});
