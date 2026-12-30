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
    { isExpected: true, needle: 'LPH', operator: 'contains', value: 'Alpha' },
    { isExpected: false, needle: 'xyz', operator: 'contains', value: 'Alpha' },
    {
      isExpected: false,
      needle: 'lph',
      operator: 'notContains',
      value: 'Alpha',
    },
    { isExpected: true, needle: 'al', operator: 'startsWith', value: 'Alpha' },
    { isExpected: false, needle: 'ph', operator: 'startsWith', value: 'Alpha' },
    { isExpected: true, needle: 'HA', operator: 'endsWith', value: 'Alpha' },
    { isExpected: false, needle: 'al', operator: 'endsWith', value: 'Alpha' },
    { isExpected: true, needle: 'Alpha', operator: 'equals', value: 'Alpha' },
    { isExpected: false, needle: 'alpha', operator: 'equals', value: 'Alpha' },
    {
      isExpected: true,
      needle: 'alpha',
      operator: 'notEquals',
      value: 'Alpha',
    },
    {
      isExpected: true,
      needle: 'maria',
      operator: 'contains',
      value: 'María Peña',
    },
    {
      isExpected: true,
      needle: 'MARÍA',
      operator: 'contains',
      value: 'María Peña',
    },
    {
      isExpected: true,
      needle: 'maría'.normalize('NFD'),
      operator: 'contains',
      value: 'María Peña',
    },
    {
      isExpected: false,
      needle: 'maria',
      operator: 'notContains',
      value: 'María Peña',
    },
    {
      isExpected: true,
      needle: 'mari',
      operator: 'startsWith',
      value: 'María Peña',
    },
    {
      isExpected: true,
      needle: 'pena',
      operator: 'endsWith',
      value: 'María Peña',
    },
    {
      isExpected: false,
      needle: 'Maria Pena',
      operator: 'equals',
      value: 'María Peña',
    },
    {
      isExpected: true,
      needle: 'Maria Pena',
      operator: 'notEquals',
      value: 'María Peña',
    },
  ] as const)(
    'folds case and accents for a pattern and compares the rest exactly: $value $operator $needle',
    ({ isExpected, needle, operator, value }) => {
      expect(
        matchesTextFilter({
          filter: { operator, type: 'text', value: needle },
          value,
        }),
      ).toBe(isExpected);
    },
  );

  it.each([
    { isExpected: false, needle: 'maria' },
    { isExpected: true, needle: 'MARÍA' },
  ])(
    'tells accents apart when the column asks for it: $needle',
    ({ isExpected, needle }) => {
      expect(
        matchesTextFilter({
          filter: { operator: 'contains', type: 'text', value: needle },
          isAccentSensitive: true,
          value: 'María',
        }),
      ).toBe(isExpected);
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
