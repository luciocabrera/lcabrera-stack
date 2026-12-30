import { expect, it } from 'vite-plus/test';

import { toTextQueryFilters } from './to-text-query-filters.util.ts';

it('maps contains/startsWith/endsWith to ilike patterns', () => {
  expect(
    toTextQueryFilters({
      column: 'customer_name',
      filter: { operator: 'contains', type: 'text', value: 'ada' },
    }),
  ).toStrictEqual([
    { column: 'customer_name', operator: 'ilike', value: '%ada%' },
  ]);
  expect(
    toTextQueryFilters({
      column: 'customer_name',
      filter: { operator: 'startsWith', type: 'text', value: 'ad' },
    }),
  ).toStrictEqual([
    { column: 'customer_name', operator: 'ilike', value: 'ad%' },
  ]);
  expect(
    toTextQueryFilters({
      column: 'customer_name',
      filter: { operator: 'endsWith', type: 'text', value: 'da' },
    }),
  ).toStrictEqual([
    { column: 'customer_name', operator: 'ilike', value: '%da' },
  ]);
});

it('maps notContains to a notIlike pattern', () => {
  expect(
    toTextQueryFilters({
      column: 'customer_name',
      filter: { operator: 'notContains', type: 'text', value: 'temp' },
    }),
  ).toStrictEqual([
    { column: 'customer_name', operator: 'notIlike', value: '%temp%' },
  ]);
});

it('maps equals/notEquals to eq/neq', () => {
  expect(
    toTextQueryFilters({
      column: 'carrier',
      filter: { operator: 'equals', type: 'text', value: 'UPS' },
    }),
  ).toStrictEqual([{ column: 'carrier', operator: 'eq', value: 'UPS' }]);
  expect(
    toTextQueryFilters({
      column: 'carrier',
      filter: { operator: 'notEquals', type: 'text', value: 'UPS' },
    }),
  ).toStrictEqual([{ column: 'carrier', operator: 'neq', value: 'UPS' }]);
});

it('drops empty values', () => {
  expect(
    toTextQueryFilters({
      column: 'carrier',
      filter: { operator: 'contains', type: 'text', value: '' },
    }),
  ).toStrictEqual([]);
});

it.each([
  { operator: 'contains', queryOperator: 'ilike', value: '%José%' },
  { operator: 'endsWith', queryOperator: 'ilike', value: '%José' },
  { operator: 'notContains', queryOperator: 'notIlike', value: '%José%' },
  { operator: 'startsWith', queryOperator: 'ilike', value: 'José%' },
] as const)(
  'marks $operator to ignore accents',
  ({ operator, queryOperator, value }) => {
    expect(
      toTextQueryFilters({
        column: 'name',
        filter: { operator, type: 'text', value: 'José' },
        ignoreAccents: true,
      }),
    ).toStrictEqual([
      { column: 'name', ignoreAccents: true, operator: queryOperator, value },
    ]);
  },
);

it.each([
  { operator: 'equals', query: 'eq' },
  { operator: 'notEquals', query: 'neq' },
] as const)(
  'keeps $operator exact when accents are ignored',
  ({ operator, query }) => {
    expect(
      toTextQueryFilters({
        column: 'name',
        filter: { operator, type: 'text', value: 'José' },
        ignoreAccents: true,
      }),
    ).toStrictEqual([{ column: 'name', operator: query, value: 'José' }]);
  },
);
