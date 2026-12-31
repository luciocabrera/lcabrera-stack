import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toTableEmptyStateNotice } from './toTableEmptyStateNotice.util';

const NO_FILTERS = {
  emptyNotice: {},
  emptySearchMessage: undefined,
  hasFilters: false,
  hasReversedRange: false,
  searchText: '',
};

const EMPTY = {
  ...NO_FILTERS,
  columnName: undefined,
  error: undefined,
  titleSingular: 'Order',
  translations: DEFAULT_TRANSLATIONS.table,
};

describe('toTableEmptyStateNotice', () => {
  it('names a range that ends before it starts, also beside a search', () => {
    expect(
      toTableEmptyStateNotice({
        ...EMPTY,
        hasFilters: true,
        hasReversedRange: true,
        searchText: 'ana',
      }),
    ).toStrictEqual({
      message: DEFAULT_TRANSLATIONS.table.datesReversed,
      title: DEFAULT_TRANSLATIONS.table.emptyFilters,
    });
  });

  it('names the search before the filters that are on as well', () => {
    expect(
      toTableEmptyStateNotice({
        ...EMPTY,
        hasFilters: true,
        searchText: 'ana',
      }),
    ).toStrictEqual({
      message: 'Check the spelling, or clear the search.',
      title: 'No results for “ana”',
    });
  });

  it("shows the app's own sentence for an empty search", () => {
    expect(
      toTableEmptyStateNotice({
        ...EMPTY,
        emptySearchMessage: 'This list shows this week only.',
        searchText: 'ana',
      }).message,
    ).toBe('This list shows this week only.');
  });

  it('blames the filters when no search is on', () => {
    expect(
      toTableEmptyStateNotice({ ...EMPTY, hasFilters: true }),
    ).toStrictEqual({
      message: 'Change the filters, or clear them.',
      title: 'No rows match these filters',
    });
  });

  it('shows the table title and the filters nudge when nothing was refused', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: undefined,
      error: undefined,
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.title).toBe('Order');
    expect(notice.message).toMatch(/There are no records to show/);
  });

  it("shows the app's own heading and sentence, but never over a filter or an error", () => {
    const emptyNotice = { message: 'No boat sails today.', title: 'No boats' };

    expect(toTableEmptyStateNotice({ ...EMPTY, emptyNotice })).toStrictEqual(
      emptyNotice,
    );
    expect(
      toTableEmptyStateNotice({ ...EMPTY, emptyNotice, hasFilters: true })
        .title,
    ).toBe('No rows match these filters');
    expect(
      toTableEmptyStateNotice({
        ...EMPTY,
        emptyNotice,
        error: { kind: 'db-canceled', message: 'It took too long.' },
      }).message,
    ).toBe('It took too long.');
  });

  it('names the refused column in the heading and keeps the endpoint sentence', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: 'Total Amount',
      error: {
        column: 'total_amount',
        kind: 'grouping-refused',
        message:
          'Column "total_amount" is not a legal group key: too-many-distinct.',
        reason: 'column-not-groupable',
      },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.title).toBe('Grouping by Total Amount was refused');
    expect(notice.message).toBe(
      'Column "total_amount" is not a legal group key: too-many-distinct.',
    );
  });

  it('does not blame the widest key when a key combination is what was refused', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: 'Delivery Date',
      error: {
        column: 'delivery_date',
        estimatedRows: 73_600,
        kind: 'grouping-refused',
        message:
          'This grouping is estimated to return 73600 rows, past the 50000 ceiling. Column "delivery_date" is the widest group key at 736 distinct values — drop it or filter it down.',
        reason: 'estimate-too-large',
      },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.title).toBe('This grouping was refused');
    expect(notice.message).toContain('delivery_date');
    expect(notice.message).toContain('drop it or filter it down');
  });

  it('does not call an illegal aggregate a refused group key', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: 'Order Notes',
      error: {
        column: 'order_notes',
        kind: 'grouping-refused',
        message:
          '"sum" is not legal for column "order_notes" (text); the catalogue offers count, countDistinct.',
        reason: 'aggregate-not-legal',
      },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.title).toBe('This grouping was refused');
    expect(notice.message).toContain('order_notes');
  });

  it('still says a grouping was refused when the refusal names no single column', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: undefined,
      error: {
        kind: 'grouping-refused',
        message: 'A grouped query takes at most 4 group keys; got 5.',
        reason: 'too-many-keys',
      },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.title).toBe('This grouping was refused');
    expect(notice.message).toBe(
      'A grouped query takes at most 4 group keys; got 5.',
    );
  });

  it('tells a cancelled query apart from a failed one', () => {
    const canceled = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: undefined,
      error: { kind: 'db-canceled', message: 'The query was cancelled.' },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });
    const failed = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: undefined,
      error: { kind: 'db-failed', message: 'The database rejected the read.' },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(canceled.title).toBe('This query took too long');
    expect(failed.title).toBe('This table could not be loaded');
    expect(canceled.message).toBe('The query was cancelled.');
    expect(failed.message).toBe('The database rejected the read.');
  });

  it('never falls back to the no-data message once an error arrived', () => {
    const notice = toTableEmptyStateNotice({
      ...NO_FILTERS,
      columnName: undefined,
      error: {
        kind: 'unexpected',
        message: 'The request could not be completed.',
      },
      titleSingular: 'Order',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(notice.message).not.toMatch(/There are no records to show/);
    expect(notice.message).toBe('The request could not be completed.');
  });
});
