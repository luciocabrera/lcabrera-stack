import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type { DateFilter } from './filters.types.ts';

export type ToDateQueryFiltersArgs = {
  readonly column: string;
  readonly filter: DateFilter;
  /** The IANA zone whose midnight starts a day. Defaults to the database session's. */
  readonly timeZone?: string | undefined;
};

type DayBoundArgs = {
  readonly column: string;
  readonly days: 0 | 1;
  readonly timeZone: string | undefined;
  readonly value: string;
};

type DayStartArgs = {
  readonly days: 0 | 1;
  readonly time: number;
  readonly timeZone: string | undefined;
};

const DAY_IN_MS = 86_400_000;
const ISO_DAY_LENGTH = 10;

const toIsoDay = (time: number) =>
  new Date(time).toISOString().slice(0, ISO_DAY_LENGTH);

const readDay = (value: string) => {
  const day = value.slice(0, ISO_DAY_LENGTH);
  const time = Date.parse(day);

  return Number.isNaN(time) || toIsoDay(time) !== day ? undefined : time;
};

const toDayStart = ({ days, time, timeZone }: DayStartArgs) => {
  const day = toIsoDay(time + days * DAY_IN_MS);

  return timeZone === undefined ? day : `${day} 00:00:00 ${timeZone}`;
};

const toLowerBound = ({
  column,
  days,
  timeZone,
  value,
}: DayBoundArgs): QueryFilter => {
  const time = readDay(value);

  return time === undefined
    ? { column, operator: days === 0 ? 'gte' : 'gt', value }
    : {
        column,
        operator: 'gte',
        value: toDayStart({ days, time, timeZone }),
      };
};

const toUpperBound = ({
  column,
  days,
  timeZone,
  value,
}: DayBoundArgs): QueryFilter => {
  const time = readDay(value);

  return time === undefined
    ? { column, operator: days === 0 ? 'lt' : 'lte', value }
    : { column, operator: 'lt', value: toDayStart({ days, time, timeZone }) };
};

export const toDateQueryFilters = ({
  column,
  filter,
  timeZone,
}: ToDateQueryFiltersArgs): readonly QueryFilter[] => {
  const { operator, value, value2 } = filter;

  if (value === '') {
    return [];
  }

  const bound = { column, timeZone, value };

  switch (operator) {
    case 'after': {
      return [toLowerBound({ ...bound, days: 1 })];
    }
    case 'before': {
      return [toUpperBound({ ...bound, days: 0 })];
    }
    case 'onOrAfter': {
      return [toLowerBound({ ...bound, days: 0 })];
    }
    case 'onOrBefore': {
      return [toUpperBound({ ...bound, days: 1 })];
    }
    default: {
      const last =
        operator === 'between' && value2 !== undefined && value2 !== ''
          ? value2
          : value;

      return [
        toLowerBound({ ...bound, days: 0 }),
        toUpperBound({ ...bound, days: 1, value: last }),
      ];
    }
  }
};
