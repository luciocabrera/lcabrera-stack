// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from './TranslationsContext.constants';

const { grouping, navigation, rolesScreen, select, table, tableSettings } =
  DEFAULT_TRANSLATIONS;

type GetBlankTextsArgs = {
  readonly path?: string;
  readonly value: unknown;
};

const getBlankTexts = ({
  path = '',
  value,
}: GetBlankTextsArgs): readonly string[] => {
  if (typeof value === 'string') return value.trim() === '' ? [path] : [];
  if (typeof value !== 'object' || value === null) return [];

  return Object.entries(value).flatMap(([key, child]) =>
    getBlankTexts({ path: `${path}/${key}`, value: child }),
  );
};

afterEach(cleanup);

describe('DEFAULT_TRANSLATIONS', () => {
  it('leaves no text blank', () => {
    expect(getBlankTexts({ value: DEFAULT_TRANSLATIONS })).toEqual([]);
  });

  it('names the record in the row actions', () => {
    expect([
      table.view('Order'),
      table.edit('Order'),
      table.delete('Order'),
      table.deleteConfirm('Order'),
    ]).toEqual([
      'View Order',
      'Edit Order',
      'Delete Order',
      'Are you sure you want to delete this order?',
    ]);
  });

  it('names the column and the direction of a sort', () => {
    expect([
      tableSettings.sortBy({ column: 'Price', direction: 'asc' }),
      tableSettings.sortBy({ column: 'Price', direction: 'desc' }),
      tableSettings.removeSort('Price'),
    ]).toEqual([
      'Sort Price ascending',
      'Sort Price descending',
      'Remove Price sort',
    ]);
  });

  it('counts the filters and the rows of the line above a table', () => {
    expect([1, 2].map((count) => table.moreFilters(count))).toStrictEqual([
      '1 more filter',
      '2 more filters',
    ]);
    expect(
      [1, 3].map((total) => table.shownRows({ shown: 1, total })),
    ).toStrictEqual(['1 of 1 row', '1 of 3 rows']);
    expect(table.shownRowsShort({ shown: 1, total: 3 })).toBe('1 of 3');
    expect(
      [0, 2].map((others) => table.sortedBy({ column: 'Price', others })),
    ).toStrictEqual(['Sorted by Price', 'Sorted by Price +2']);
    expect(
      [0, 2].map((others) =>
        table.backToStartingSort({ column: 'Price', others }),
      ),
    ).toStrictEqual([
      'Back to the starting order: Price',
      'Back to the starting order: Price +2',
    ]);
  });

  it('names a tick box of the roles screen by its column, then its row', () => {
    expect(
      rolesScreen.permission({ action: 'Read', resource: 'Invoices' }),
    ).toBe('Read Invoices');
  });

  it('adds the total to the loaded count only when it is known', () => {
    expect([
      select.loaded({ count: 3 }),
      select.loaded({ count: 3, total: 10 }),
    ]).toEqual(['Loaded: 3', 'Loaded: 3 / 10']);
  });

  it('starts the new-tab hint in lower case, for the parentheses after a label', () => {
    expect(navigation.opensInNewTab).toBe('opens in a new tab');
  });

  it('asks how a column joins the grouping in one sentence', () => {
    const { container } = render(<p>{grouping.choicePrompt('Price')}</p>);

    expect(container.textContent).toBe(
      'The grouping decides which columns the grid shows. Add Price to it as:',
    );
  });
});
