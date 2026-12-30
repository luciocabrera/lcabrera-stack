import { expect, it } from 'vite-plus/test';

import type { DateFilter } from './filters.types.ts';

import { buildWhereClause } from '../db/query-builder/build-where-clause.util.ts';
import { toQueryFilters } from './to-query-filters.util.ts';

it('dispatches each column filter to its type mapper and flattens', () => {
  const result = toQueryFilters({
    filters: {
      is_vip_customer: { type: 'boolean', value: true },
      order_status: { type: 'multiSelect', values: ['Pending'] },
      quantity: { operator: 'between', type: 'number', value: 1, value2: 3 },
    },
  });

  expect(result).toStrictEqual([
    { column: 'is_vip_customer', operator: 'eq', value: true },
    { column: 'order_status', operator: 'in', value: ['Pending'] },
    { column: 'quantity', operator: 'gte', value: 1 },
    { column: 'quantity', operator: 'lte', value: 3 },
  ]);
});

it('routes a text notContains filter through to a notIlike entry', () => {
  expect(
    toQueryFilters({
      filters: {
        customer_name: { operator: 'notContains', type: 'text', value: 'temp' },
      },
    }),
  ).toStrictEqual([
    { column: 'customer_name', operator: 'notIlike', value: '%temp%' },
  ]);
});

it('returns an empty array for no filters', () => {
  expect(toQueryFilters({ filters: {} })).toStrictEqual([]);
});

it('maps an empty filter to a unary query filter carrying no value', () => {
  expect(
    toQueryFilters({
      filters: { shipping_country: { operator: 'isEmpty', type: 'empty' } },
    }),
  ).toStrictEqual([{ column: 'shipping_country', operator: 'isNull' }]);
});

it('reaches SQL as IS NULL, binding no parameter and shifting no index', () => {
  const { text, values } = buildWhereClause({
    filters: toQueryFilters({
      filters: {
        a_country: { operator: 'isEmpty', type: 'empty' },
        z_quantity: { operator: 'greaterThan', type: 'number', value: 2 },
      },
    }),
  });

  expect(text).toBe('WHERE "a_country" IS NULL AND "z_quantity" > $1');
  expect(values).toStrictEqual([2]);
});

it('starts the days of a date filter in the time zone named for its column', () => {
  expect(
    toQueryFilters({
      filters: {
        ends_at: { operator: 'onOrAfter', type: 'date', value: '2026-12-26' },
        starts_at: { operator: 'before', type: 'date', value: '2026-12-26' },
      },
      timeZones: { starts_at: 'Europe/Madrid' },
    }),
  ).toStrictEqual([
    { column: 'ends_at', operator: 'gte', value: '2026-12-26' },
    {
      column: 'starts_at',
      operator: 'lt',
      value: '2026-12-26 00:00:00 Europe/Madrid',
    },
  ]);
});

it('reads only the time zones named on the map itself', () => {
  const after: DateFilter = {
    operator: 'after',
    type: 'date',
    value: '2026-12-26',
  };

  expect(
    toQueryFilters({
      filters: Object.fromEntries([['constructor', after]]),
      timeZones: {},
    }),
  ).toStrictEqual([
    { column: 'constructor', operator: 'gte', value: '2026-12-27' },
  ]);
});

it('ignores accents on the text filters of the columns named', () => {
  const filters = {
    city: { operator: 'contains', type: 'text', value: 'é' },
    name: { operator: 'contains', type: 'text', value: 'é' },
  } as const;
  const city = { column: 'city', operator: 'ilike', value: '%é%' };
  const name = { column: 'name', operator: 'ilike', value: '%é%' };

  expect(toQueryFilters({ filters, ignoreAccents: ['name'] })).toStrictEqual([
    city,
    { ...name, ignoreAccents: true },
  ]);
  expect(toQueryFilters({ filters })).toStrictEqual([city, name]);
});
