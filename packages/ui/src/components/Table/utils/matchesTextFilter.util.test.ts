import { describe, expect, it } from 'vite-plus/test';

import { matchesTextFilter } from './matchesTextFilter.util';

const JSON_NULL: unknown = null;

describe('matchesTextFilter', () => {
  it('matches every row while the filter text is empty', () => {
    expect(
      matchesTextFilter({
        filter: { operator: 'contains', type: 'text', value: '' },
        value: JSON_NULL,
      }),
    ).toBe(true);
  });

  it('never matches a missing value once the filter has text', () => {
    expect(
      matchesTextFilter({
        filter: { operator: 'notContains', type: 'text', value: 'a' },
        value: JSON_NULL,
      }),
    ).toBe(false);
  });

  it.each([
    { isExpected: true, needle: 'LPH', operator: 'contains' },
    { isExpected: false, needle: 'xyz', operator: 'contains' },
    { isExpected: false, needle: 'lph', operator: 'notContains' },
    { isExpected: true, needle: 'al', operator: 'startsWith' },
    { isExpected: false, needle: 'ph', operator: 'startsWith' },
    { isExpected: true, needle: 'HA', operator: 'endsWith' },
    { isExpected: false, needle: 'al', operator: 'endsWith' },
  ] as const)(
    'folds case for $operator $needle',
    ({ isExpected, needle, operator }) => {
      expect(
        matchesTextFilter({
          filter: { operator, type: 'text', value: needle },
          value: 'Alpha',
        }),
      ).toBe(isExpected);
    },
  );

  it.each([
    { isExpected: true, needle: 'Alpha', operator: 'equals' },
    { isExpected: false, needle: 'alpha', operator: 'equals' },
    { isExpected: true, needle: 'alpha', operator: 'notEquals' },
  ] as const)(
    'compares $operator $needle exactly',
    ({ isExpected, needle, operator }) => {
      expect(
        matchesTextFilter({
          filter: { operator, type: 'text', value: needle },
          value: 'Alpha',
        }),
      ).toBe(isExpected);
    },
  );

  it.each([
    { isExpected: true, needle: 'maria', operator: 'contains' },
    { isExpected: true, needle: 'MARÍA', operator: 'contains' },
    {
      isExpected: true,
      needle: 'maría'.normalize('NFD'),
      operator: 'contains',
    },
    { isExpected: false, needle: 'maria', operator: 'notContains' },
    { isExpected: true, needle: 'mari', operator: 'startsWith' },
    { isExpected: true, needle: 'pena', operator: 'endsWith' },
    { isExpected: false, needle: 'Maria Pena', operator: 'equals' },
    { isExpected: true, needle: 'Maria Pena', operator: 'notEquals' },
  ] as const)(
    'reads María Peña for $operator $needle',
    ({ isExpected, needle, operator }) => {
      const filter = { operator, type: 'text', value: needle } as const;

      expect(matchesTextFilter({ filter, value: 'María Peña' })).toBe(
        isExpected,
      );
    },
  );

  it('finds a value without accents by a filter with them', () => {
    expect(
      matchesTextFilter({
        filter: { operator: 'contains', type: 'text', value: 'maría' },
        value: 'Maria',
      }),
    ).toBe(true);
  });

  it('reads a non-string value through its text', () => {
    expect(
      matchesTextFilter({
        filter: { operator: 'equals', type: 'text', value: '42' },
        value: 42,
      }),
    ).toBe(true);
  });
});
