import { describe, expect, it } from 'vite-plus/test';

import type { DateFilter } from '#ui/types/filterOperators.types';

import { createDayReader } from './createDayReader.util';
import { matchesDateFilter } from './matchesDateFilter.util';

const readDay = createDayReader('UTC');
const JSON_NULL: unknown = null;

describe('matchesDateFilter', () => {
  it('matches every row while the filter has no date', () => {
    expect(
      matchesDateFilter({
        filter: { operator: 'after', type: 'date', value: '' },
        readDay,
        value: JSON_NULL,
      }),
    ).toBe(true);
  });

  it('never matches a missing or unreadable value', () => {
    const filter: DateFilter = {
      operator: 'before',
      type: 'date',
      value: '2024-01-02',
    };

    expect(matchesDateFilter({ filter, readDay, value: JSON_NULL })).toBe(
      false,
    );
    expect(matchesDateFilter({ filter, readDay, value: 'soon' })).toBe(false);
  });

  it.each([
    { date: '2024-01-01', isExpected: true, operator: 'after' },
    { date: '2024-01-02', isExpected: false, operator: 'after' },
    { date: '2024-01-03', isExpected: true, operator: 'before' },
    { date: '2024-01-02', isExpected: false, operator: 'before' },
    { date: '2024-01-02', isExpected: true, operator: 'equals' },
    { date: '2024-01-01', isExpected: false, operator: 'equals' },
    { date: '2024-01-02', isExpected: true, operator: 'onOrAfter' },
    { date: '2024-01-01', isExpected: true, operator: 'onOrAfter' },
    { date: '2024-01-03', isExpected: false, operator: 'onOrAfter' },
    { date: '2024-01-02', isExpected: true, operator: 'onOrBefore' },
    { date: '2024-01-03', isExpected: true, operator: 'onOrBefore' },
    { date: '2024-01-01', isExpected: false, operator: 'onOrBefore' },
  ] as const)(
    'applies $operator $date to 2024-01-02',
    ({ date, isExpected, operator }) => {
      expect(
        matchesDateFilter({
          filter: { operator, type: 'date', value: date },
          readDay,
          value: '2024-01-02',
        }),
      ).toBe(isExpected);
    },
  );

  it('includes both bounds of a range', () => {
    const filter: DateFilter = {
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '2024-01-31',
    };

    expect(matchesDateFilter({ filter, readDay, value: '2024-01-01' })).toBe(
      true,
    );
    expect(matchesDateFilter({ filter, readDay, value: '2024-01-31' })).toBe(
      true,
    );
    expect(matchesDateFilter({ filter, readDay, value: '2024-02-01' })).toBe(
      false,
    );
  });

  it('treats a range with no end as an equality', () => {
    const filter: DateFilter = {
      operator: 'between',
      type: 'date',
      value: '2024-01-01',
      value2: '',
    };

    expect(matchesDateFilter({ filter, readDay, value: '2024-01-01' })).toBe(
      true,
    );
    expect(matchesDateFilter({ filter, readDay, value: '2024-01-02' })).toBe(
      false,
    );
  });

  it('reads a number as a timestamp', () => {
    expect(
      matchesDateFilter({
        filter: { operator: 'equals', type: 'date', value: '2024-01-02' },
        readDay,
        value: Date.parse('2024-01-02'),
      }),
    ).toBe(true);
  });

  it.each([' ', Number.NaN, new Date('not a date')])(
    'never matches the unreadable value %o',
    (value) => {
      expect(
        matchesDateFilter({
          filter: { operator: 'after', type: 'date', value: '2000-01-01' },
          readDay,
          value,
        }),
      ).toBe(false);
    },
  );

  it('never matches against a filter date it cannot read', () => {
    expect(
      matchesDateFilter({
        filter: { operator: 'before', type: 'date', value: 'soon' },
        readDay,
        value: '2024-01-02',
      }),
    ).toBe(false);
    expect(
      matchesDateFilter({
        filter: {
          operator: 'between',
          type: 'date',
          value: '2024-01-01',
          value2: 'later',
        },
        readDay,
        value: '2024-01-02',
      }),
    ).toBe(false);
  });

  it('reads a Date value', () => {
    expect(
      matchesDateFilter({
        filter: { operator: 'equals', type: 'date', value: '2024-01-02' },
        readDay,
        value: new Date('2024-01-02'),
      }),
    ).toBe(true);
  });

  const OPERATORS = [
    {
      expected: ['2026-01-02 00:00'],
      filter: { operator: 'after', type: 'date', value: '2026-01-01' },
      name: 'after',
    },
    {
      expected: ['2025-12-30 23:59', '2025-12-31 23:59'],
      filter: { operator: 'before', type: 'date', value: '2026-01-01' },
      name: 'before',
    },
    {
      expected: ['2026-01-01 00:00', '2026-01-01 12:00', '2026-01-01 23:59'],
      filter: { operator: 'equals', type: 'date', value: '2026-01-01' },
      name: 'equals',
    },
    {
      expected: [
        '2025-12-31 23:59',
        '2026-01-01 00:00',
        '2026-01-01 12:00',
        '2026-01-01 23:59',
      ],
      filter: {
        operator: 'between',
        type: 'date',
        value: '2025-12-31',
        value2: '2026-01-01',
      },
      name: 'between',
    },
    {
      expected: [
        '2026-01-01 00:00',
        '2026-01-01 12:00',
        '2026-01-01 23:59',
        '2026-01-02 00:00',
      ],
      filter: { operator: 'onOrAfter', type: 'date', value: '2026-01-01' },
      name: 'onOrAfter',
    },
    {
      expected: [
        '2025-12-30 23:59',
        '2025-12-31 23:59',
        '2026-01-01 00:00',
        '2026-01-01 12:00',
        '2026-01-01 23:59',
      ],
      filter: { operator: 'onOrBefore', type: 'date', value: '2026-01-01' },
      name: 'onOrBefore',
    },
  ] as const;

  describe.each([
    { offset: '-05:00', timeZone: 'America/New_York' },
    { offset: '+09:00', timeZone: 'Asia/Tokyo' },
    { offset: 'Z', timeZone: 'UTC' },
  ])('around midnight in $timeZone', ({ offset, timeZone }) => {
    it.each(OPERATORS)(
      'keeps the whole days of $name',
      ({ expected, filter }) => {
        const readZonedDay = createDayReader(timeZone);
        const kept = [
          '2025-12-30 23:59',
          '2025-12-31 23:59',
          '2026-01-01 00:00',
          '2026-01-01 12:00',
          '2026-01-01 23:59',
          '2026-01-02 00:00',
        ].filter((time) =>
          matchesDateFilter({
            filter,
            readDay: readZonedDay,
            value: `${time.replace(' ', 'T')}:00${offset}`,
          }),
        );

        expect(kept).toStrictEqual(expected);
      },
    );
  });
});
