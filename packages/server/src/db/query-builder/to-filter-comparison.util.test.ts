import { expect, it } from 'vite-plus/test';

import { toAccentFreeSql } from './to-accent-free-sql.util.ts';
import { toFilterComparison } from './to-filter-comparison.util.ts';

const term = '"name"';

it.each(['ilike', 'notIlike'] as const)(
  'takes the accents off both sides of %s',
  (operator) => {
    expect(
      toFilterComparison({
        filter: {
          column: 'name',
          ignoreAccents: true,
          operator,
          value: '%María%',
        },
        term,
      }),
    ).toStrictEqual({
      comparison: { operator, value: '%Maria%' },
      term: toAccentFreeSql(term),
    });
  },
);

it.each([
  { column: 'name', operator: 'ilike', value: '%María%' },
  { column: 'name', ignoreAccents: false, operator: 'ilike', value: 'María' },
  { column: 'name', ignoreAccents: true, operator: 'eq', value: 'María' },
  { column: 'name', operator: 'isNull' },
] as const)('leaves %o as it is', (filter) => {
  expect(toFilterComparison({ filter, term })).toStrictEqual({
    comparison: filter,
    term,
  });
});
