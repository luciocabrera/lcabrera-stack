import { describe, expect, it } from 'vite-plus/test';

import type { DateFilter } from './filters.types.ts';

import { toDateQueryFilters } from './to-date-query-filters.util.ts';

const column = 'starts_at';

describe('toDateQueryFilters', () => {
  it.each<{
    readonly expected: readonly unknown[];
    readonly filter: DateFilter;
  }>([
    {
      expected: [
        { column, operator: 'gte', value: '2026-12-26' },
        { column, operator: 'lt', value: '2026-12-27' },
      ],
      filter: { operator: 'equals', type: 'date', value: '2026-12-26' },
    },
    {
      expected: [{ column, operator: 'gte', value: '2026-12-27' }],
      filter: { operator: 'after', type: 'date', value: '2026-12-26' },
    },
    {
      expected: [{ column, operator: 'lt', value: '2026-12-26' }],
      filter: { operator: 'before', type: 'date', value: '2026-12-26' },
    },
    {
      expected: [
        { column, operator: 'gte', value: '2026-12-26' },
        { column, operator: 'lt', value: '2026-12-28' },
      ],
      filter: {
        operator: 'between',
        type: 'date',
        value: '2026-12-26',
        value2: '2026-12-27',
      },
    },
    {
      expected: [{ column, operator: 'gte', value: '2026-12-26' }],
      filter: { operator: 'onOrAfter', type: 'date', value: '2026-12-26' },
    },
    {
      expected: [{ column, operator: 'lt', value: '2026-12-27' }],
      filter: { operator: 'onOrBefore', type: 'date', value: '2026-12-26' },
    },
  ])('bounds $filter.operator by whole days', ({ expected, filter }) => {
    expect(toDateQueryFilters({ column, filter })).toStrictEqual(expected);
  });

  it.each([
    { next: '2027-01-01', value: '2026-12-31' },
    { next: '2028-03-01', value: '2028-02-29' },
  ])('ends $value at the start of $next', ({ next, value }) => {
    expect(
      toDateQueryFilters({
        column,
        filter: { operator: 'onOrBefore', type: 'date', value },
      }),
    ).toStrictEqual([{ column, operator: 'lt', value: next }]);
  });

  it('starts each day at midnight in the time zone it is given', () => {
    expect(
      toDateQueryFilters({
        column,
        filter: {
          operator: 'between',
          type: 'date',
          value: '2026-12-26',
          value2: '2026-12-27',
        },
        timeZone: 'Europe/Madrid',
      }),
    ).toStrictEqual([
      { column, operator: 'gte', value: '2026-12-26 00:00:00 Europe/Madrid' },
      { column, operator: 'lt', value: '2026-12-28 00:00:00 Europe/Madrid' },
    ]);
  });

  it('reads the day a timestamp value begins with', () => {
    expect(
      toDateQueryFilters({
        column,
        filter: {
          operator: 'after',
          type: 'date',
          value: '2026-12-26T23:30:00Z',
        },
      }),
    ).toStrictEqual([{ column, operator: 'gte', value: '2026-12-27' }]);
  });

  it.each<{
    readonly filter: Omit<DateFilter, 'type'>;
    readonly label: string;
  }>([
    { filter: { operator: 'between', value: '2026-12-26' }, label: 'none' },
    {
      filter: { operator: 'between', value: '2026-12-26', value2: '' },
      label: 'an empty one',
    },
    {
      filter: { operator: 'equals', value: '2026-12-26', value2: '2026-12-30' },
      label: 'one an equality ignores',
    },
  ])('keeps the first day alone with $label as the last day', ({ filter }) => {
    expect(
      toDateQueryFilters({ column, filter: { ...filter, type: 'date' } }),
    ).toStrictEqual([
      { column, operator: 'gte', value: '2026-12-26' },
      { column, operator: 'lt', value: '2026-12-27' },
    ]);
  });

  it('maps a filter with no date yet to no clause', () => {
    expect(
      toDateQueryFilters({
        column,
        filter: { operator: 'after', type: 'date', value: '' },
        timeZone: 'UTC',
      }),
    ).toStrictEqual([]);
  });

  it.each<{
    readonly expected: readonly unknown[];
    readonly filter: DateFilter;
  }>([
    {
      expected: [{ column, operator: 'gt', value: 'today' }],
      filter: { operator: 'after', type: 'date', value: 'today' },
    },
    {
      expected: [{ column, operator: 'gt', value: 'from 2026-12-26' }],
      filter: { operator: 'after', type: 'date', value: 'from 2026-12-26' },
    },
    {
      expected: [{ column, operator: 'lt', value: 'today' }],
      filter: { operator: 'before', type: 'date', value: 'today' },
    },
    {
      expected: [{ column, operator: 'gte', value: 'today' }],
      filter: { operator: 'onOrAfter', type: 'date', value: 'today' },
    },
    {
      expected: [{ column, operator: 'lte', value: 'today' }],
      filter: { operator: 'onOrBefore', type: 'date', value: 'today' },
    },
    {
      expected: [
        { column, operator: 'gte', value: '2026-02-30' },
        { column, operator: 'lte', value: '2026-02-30' },
      ],
      filter: { operator: 'equals', type: 'date', value: '2026-02-30' },
    },
    {
      expected: [
        { column, operator: 'gte', value: '2026-13-01' },
        { column, operator: 'lte', value: '2026-13-01' },
      ],
      filter: { operator: 'equals', type: 'date', value: '2026-13-01' },
    },
    {
      expected: [
        { column, operator: 'gte', value: '2026-12-26 00:00:00 UTC' },
        { column, operator: 'lte', value: '12/31/2026' },
      ],
      filter: {
        operator: 'between',
        type: 'date',
        value: '2026-12-26',
        value2: '12/31/2026',
      },
    },
  ])(
    'leaves $filter.operator $filter.value, which names no calendar day, to Postgres',
    ({ expected, filter }) => {
      expect(
        toDateQueryFilters({ column, filter, timeZone: 'UTC' }),
      ).toStrictEqual(expected);
    },
  );
});
