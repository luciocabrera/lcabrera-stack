// @vitest-environment jsdom

import { createIntersectionObserverFake } from '@lcabrera/ui/utils/tests/createIntersectionObserverFake.util';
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

const observer = createIntersectionObserverFake();

const reachEnd = () =>
  act(async () => {
    observer.trigger(true);
  });

const rowsOf = (list: string) =>
  within(screen.getByTestId(list))
    .getByTestId('table-body')
    .querySelectorAll(':scope > tr');

const settingsIn = (list: string) =>
  within(screen.getByTestId(list)).queryAllByRole('button', {
    name: 'Table settings',
  });

beforeEach(async () => {
  observer.install();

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
      expect(observer.watchedRoots()).toHaveLength(0);
    },
  );

  it('scrolls the first list with the page and the second in its own box', () => {
    const box = within(screen.getByTestId('loans-box')).getByTestId(
      'table-scroll-container',
    );

    expect(observer.watchedRoots()).toStrictEqual([undefined, box]);
  });

  it('offers the settings of the list in its own box only', () => {
    expect(settingsIn('loans-box')).toHaveLength(1);
    expect(settingsIn('loans-page')).toHaveLength(0);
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
