import { describe, expect, it, vi } from 'vite-plus/test';

import type {
  ColumnFiltersState,
  SortingState,
} from '#ui/components/Table/Table.types';

import { deriveLocalRows } from './deriveLocalRows.util';

type Row = { readonly name: string; readonly score: number };

const rows: readonly Row[] = [
  { name: 'Gamma', score: 3 },
  { name: 'Alpha', score: 1 },
  { name: 'Beta', score: 2 },
];

const NO_FILTERS = {} as ColumnFiltersState<Row>;

const toRows = (names: readonly string[]): readonly Row[] =>
  names.map((name) => ({ name, score: 0 }));

const namesOf = (derived: readonly Row[]) => derived.map((row) => row.name);

describe('deriveLocalRows', () => {
  it('keeps the given order when nothing is sorted or filtered', () => {
    expect(
      namesOf(
        deriveLocalRows({
          columnFilters: NO_FILTERS,
          columns: [],
          locale: 'en-US',
          rows,
          sorting: [],
        }),
      ),
    ).toStrictEqual(['Gamma', 'Alpha', 'Beta']);
  });

  it.each([
    { expected: ['María', 'Maria'], isAccentSensitive: undefined },
    { expected: ['Maria'], isAccentSensitive: true },
  ])(
    'finds $expected for "maria" when accents count: $isAccentSensitive',
    ({ expected, isAccentSensitive }) => {
      const columnFilters = {
        name: { operator: 'contains', type: 'text', value: 'maria' },
      } as ColumnFiltersState<Row>;

      const derived = deriveLocalRows({
        columnFilters,
        columns: [{ isAccentSensitive, key: 'name' }],
        locale: 'en-US',
        rows: toRows(['María', 'Maria', 'Ana']),
        sorting: [],
      });

      expect(namesOf(derived)).toStrictEqual(expected);
    },
  );

  it('returns a new array every time, never the rows it was given', () => {
    expect(
      deriveLocalRows({
        columnFilters: NO_FILTERS,
        columns: [],
        locale: 'en-US',
        rows,
        sorting: [],
      }),
    ).not.toBe(rows);
  });

  it('sorts the rows by the sorting state', () => {
    const sorting: SortingState<Row> = [
      { columnKey: 'score', direction: 'desc' },
    ];

    expect(
      namesOf(
        deriveLocalRows({
          columnFilters: NO_FILTERS,
          columns: [],
          locale: 'en-US',
          rows,
          sorting,
        }),
      ),
    ).toStrictEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('keeps only the rows every filter matches, then sorts them', () => {
    const columnFilters = {
      score: { operator: 'greaterThan', type: 'number', value: 1 },
    } as ColumnFiltersState<Row>;
    const sorting: SortingState<Row> = [
      { columnKey: 'name', direction: 'asc' },
    ];

    expect(
      namesOf(
        deriveLocalRows({
          columnFilters,
          columns: [],
          locale: 'en-US',
          rows,
          sorting,
        }),
      ),
    ).toStrictEqual(['Beta', 'Gamma']);
  });

  it('filters a date column on the day of its own time zone', () => {
    const startedAt = '2026-01-01T00:30:00Z';
    const countKept = (value: string) =>
      ['America/New_York', 'Asia/Tokyo'].map(
        (timeZone) =>
          deriveLocalRows<Record<string, unknown>>({
            columnFilters: {
              startedAt: { operator: 'equals', type: 'date', value },
            },
            columns: [
              { key: 'endedAt' },
              { format: { date: { timeZone } }, key: 'startedAt' },
            ],
            locale: 'en-US',
            rows: [{ startedAt }],
            sorting: [],
          }).length,
      );

    expect(countKept('2025-12-31')).toStrictEqual([1, 0]);
    expect(countKept('2026-01-01')).toStrictEqual([0, 1]);
  });

  it('leaves the rows it was given untouched', () => {
    deriveLocalRows({
      columnFilters: NO_FILTERS,
      columns: [],
      locale: 'en-US',
      rows,
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    });

    expect(namesOf(rows)).toStrictEqual(['Gamma', 'Alpha', 'Beta']);
  });

  it.each([
    {
      expected: ['Apelsin', 'Zebra', 'Ål', 'Ärlig', 'Öster'],
      locale: 'sv',
      names: ['Öster', 'Zebra', 'Apelsin', 'Ärlig', 'Ål'],
    },
    {
      expected: ['Ål', 'Apelsin', 'Ärlig', 'Öster', 'Zebra'],
      locale: 'de',
      names: ['Öster', 'Zebra', 'Apelsin', 'Ärlig', 'Ål'],
    },
    {
      expected: ['order 9', 'order 10'],
      locale: 'es',
      names: ['order 10', 'order 9'],
    },
  ])('sorts text as $expected in $locale', ({ expected, locale, names }) => {
    const sorted = deriveLocalRows({
      columnFilters: NO_FILTERS,
      columns: [],
      locale,
      rows: toRows(names),
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    });

    expect(namesOf(sorted)).toStrictEqual(expected);
  });

  describe('with a sort value on a column', () => {
    type Order = { readonly id: number; readonly status: string };

    const orders: readonly Order[] = [
      { id: 1, status: 'a' },
      { id: 2, status: 'b' },
      { id: 3, status: 'c' },
    ];
    const WORDS: Readonly<Record<string, string>> = {
      a: 'Shipped',
      b: 'Cancelled',
      c: 'Paid',
    };
    const toFilters = (value: string) =>
      ({
        status: { operator: 'equals', type: 'text', value },
      }) as ColumnFiltersState<Order>;
    const deriveIds = ({
      columnFilters = {} as ColumnFiltersState<Order>,
      sorting = [
        { columnKey: 'status', direction: 'asc' },
      ] as SortingState<Order>,
      sortValue = ({ status }: Order) => WORDS[status],
    } = {}) =>
      deriveLocalRows({
        columnFilters,
        columns: [{ key: 'id' }, { key: 'status', sortValue }],
        locale: 'en-US',
        rows: orders,
        sorting,
      }).map(({ id }) => id);

    it('sorts by that value in both directions', () => {
      expect(deriveIds()).toStrictEqual([2, 3, 1]);
      expect(
        deriveIds({ sorting: [{ columnKey: 'status', direction: 'desc' }] }),
      ).toStrictEqual([1, 3, 2]);
    });

    it('answers the rows it was given, not the ones it sorted by', () => {
      const [first] = deriveLocalRows({
        columnFilters: {} as ColumnFiltersState<Order>,
        columns: [{ key: 'status', sortValue: ({ status }) => WORDS[status] }],
        locale: 'en-US',
        rows: orders,
        sorting: [{ columnKey: 'status', direction: 'asc' }],
      });

      expect(first).toBe(orders[1]);
    });

    it('filters by the value under the key', () => {
      expect(deriveIds({ columnFilters: toFilters('c') })).toStrictEqual([3]);
      expect(deriveIds({ columnFilters: toFilters('Paid') })).toStrictEqual([]);
    });

    it('puts a missing sort value last', () => {
      expect(
        deriveIds({
          sortValue: ({ status }) => (status === 'b' ? undefined : status),
        }),
      ).toStrictEqual([1, 3, 2]);
    });

    it('reads the value once per row, and only while the column is sorted', () => {
      const sortValue = vi.fn(({ status }: Order) => WORDS[status]);

      deriveIds({ sortValue });
      expect(sortValue).toHaveBeenCalledTimes(orders.length);

      sortValue.mockClear();
      deriveIds({
        sorting: [{ columnKey: 'id', direction: 'asc' }],
        sortValue,
      });
      expect(sortValue).not.toHaveBeenCalled();
    });
  });

  describe('orders blank and missing cells', () => {
    type OrderArgs = {
      readonly direction: 'asc' | 'desc';
      readonly emptyValues?: 'first' | 'last';
    };

    const JSON_NULL: unknown = null;
    const cells: readonly Record<string, unknown>[] = [
      { value: 'b' },
      { value: JSON_NULL },
      { value: '' },
      { value: 'a' },
      { value: undefined },
    ];
    const order = ({ direction, emptyValues }: OrderArgs) =>
      deriveLocalRows({
        columnFilters: {},
        columns: [
          { emptyValues: 'first', key: 'other' },
          { emptyValues, key: 'value' },
        ],
        locale: 'en-US',
        rows: cells,
        sorting: [{ columnKey: 'value', direction }],
      }).map((row) => row.value);

    const namesByScore = (emptyValues?: 'first') =>
      deriveLocalRows({
        columnFilters: NO_FILTERS,
        columns: [
          {
            emptyValues,
            key: 'name',
            sortValue: ({ name, score }) => (score === 2 ? undefined : name),
          },
        ],
        locale: 'en-US',
        rows,
        sorting: [{ columnKey: 'name', direction: 'desc' }],
      }).map(({ name }) => name);

    it.each([{ emptyValues: undefined }, { emptyValues: 'last' }] as const)(
      'puts the missing ones last in both directions with %o, and the empty string with the text',
      (column) => {
        expect(order({ direction: 'asc', ...column })).toStrictEqual([
          '',
          'a',
          'b',
          JSON_NULL,
          undefined,
        ]);
        expect(order({ direction: 'desc', ...column })).toStrictEqual([
          'b',
          'a',
          '',
          JSON_NULL,
          undefined,
        ]);
      },
    );

    it('puts the missing ones first in both directions where the column asks', () => {
      const column = { emptyValues: 'first' } as const;

      expect(order({ direction: 'asc', ...column })).toStrictEqual([
        JSON_NULL,
        undefined,
        '',
        'a',
        'b',
      ]);
      expect(order({ direction: 'desc', ...column })).toStrictEqual([
        JSON_NULL,
        undefined,
        'b',
        'a',
        '',
      ]);
    });

    it('goes by the sort value of a column that has one', () => {
      expect(namesByScore()).toStrictEqual(['Gamma', 'Alpha', 'Beta']);
      expect(namesByScore('first')).toStrictEqual(['Beta', 'Gamma', 'Alpha']);
    });
  });
});
