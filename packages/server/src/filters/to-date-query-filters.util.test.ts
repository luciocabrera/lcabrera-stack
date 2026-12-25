import { expect, it } from 'vite-plus/test';

import type { DateFilter } from './filters.types.ts';

import { toDateQueryFilters } from './to-date-query-filters.util.ts';

type Operator = DateFilter['operator'];

const column = 'starts_at';
const DAY = '2026-12-26';
const NEXT_DAY = '2026-12-27';

const bound = (operator: string) => (value: string) => ({
  column,
  operator,
  value,
});

const gte = bound('gte');
const lt = bound('lt');

type MapArgs = Omit<DateFilter, 'type'> & { readonly timeZone?: string };

const map = ({ timeZone, ...filter }: MapArgs) =>
  toDateQueryFilters({ column, filter: { ...filter, type: 'date' }, timeZone });

const DAY_BOUNDS: Readonly<
  Record<Exclude<Operator, 'between'>, readonly unknown[]>
> = {
  after: [gte(NEXT_DAY)],
  before: [lt(DAY)],
  equals: [gte(DAY), lt(NEXT_DAY)],
  onOrAfter: [gte(DAY)],
  onOrBefore: [lt(NEXT_DAY)],
};

const RAW_OPERATORS: Readonly<
  Record<Exclude<Operator, 'between' | 'equals'>, string>
> = {
  after: 'gt',
  before: 'lt',
  onOrAfter: 'gte',
  onOrBefore: 'lte',
};

it.each(
  Object.entries(DAY_BOUNDS).map(([operator, expected]) => ({
    expected,
    operator,
  })),
)('bounds $operator by whole days', ({ expected, operator }) => {
  expect(map({ operator: operator as Operator, value: DAY })).toStrictEqual(
    expected,
  );
});

it('bounds between by whole days', () => {
  expect(
    map({ operator: 'between', value: DAY, value2: NEXT_DAY }),
  ).toStrictEqual([gte(DAY), lt('2026-12-28')]);
});

it.each([
  { next: '2027-01-01', value: '2026-12-31' },
  { next: '2028-03-01', value: '2028-02-29' },
])('ends $value at the start of $next', ({ next, value }) => {
  expect(map({ operator: 'onOrBefore', value })).toStrictEqual([lt(next)]);
});

it('starts each day at midnight in the time zone it is given', () => {
  expect(
    map({
      operator: 'between',
      timeZone: 'Europe/Madrid',
      value: DAY,
      value2: NEXT_DAY,
    }),
  ).toStrictEqual([
    gte(`${DAY} 00:00:00 Europe/Madrid`),
    lt('2026-12-28 00:00:00 Europe/Madrid'),
  ]);
});

it('reads the day a timestamp value begins with', () => {
  expect(map({ operator: 'after', value: `${DAY}T23:30:00Z` })).toStrictEqual([
    gte(NEXT_DAY),
  ]);
});

it.each<{ readonly filter: MapArgs; readonly label: string }>([
  { filter: { operator: 'between', value: DAY }, label: 'no last day' },
  {
    filter: { operator: 'between', value: DAY, value2: '' },
    label: 'an empty last day',
  },
  {
    filter: { operator: 'equals', value: DAY, value2: '2026-12-30' },
    label: 'a last day an equality ignores',
  },
])('keeps the first day alone with $label', ({ filter }) => {
  expect(map(filter)).toStrictEqual(DAY_BOUNDS.equals);
});

it('maps a filter with no date yet to no clause', () => {
  expect(map({ operator: 'after', timeZone: 'UTC', value: '' })).toStrictEqual(
    [],
  );
});

it.each(
  Object.entries(RAW_OPERATORS).map(([operator, raw]) => ({ operator, raw })),
)(
  'leaves $operator today, which names no calendar day, to Postgres as $raw',
  ({ operator, raw }) => {
    expect(
      map({ operator: operator as Operator, timeZone: 'UTC', value: 'today' }),
    ).toStrictEqual([bound(raw)('today')]);
  },
);

it('leaves after a value that only contains a day to Postgres', () => {
  expect(map({ operator: 'after', value: `from ${DAY}` })).toStrictEqual([
    bound('gt')(`from ${DAY}`),
  ]);
});

it.each(['2026-02-30', '2026-13-01'])(
  'leaves equals %s, which names no calendar day, to Postgres',
  (value) => {
    expect(map({ operator: 'equals', timeZone: 'UTC', value })).toStrictEqual([
      gte(value),
      bound('lte')(value),
    ]);
  },
);

it('leaves a last day that names no calendar day to Postgres', () => {
  expect(
    map({
      operator: 'between',
      timeZone: 'UTC',
      value: DAY,
      value2: '12/31/2026',
    }),
  ).toStrictEqual([gte(`${DAY} 00:00:00 UTC`), bound('lte')('12/31/2026')]);
});
