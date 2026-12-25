import type { DateFilter } from '#ui/types/filterOperators.types';

import type { createDayReader } from './createDayReader.util';

type MatchesDateFilterArgs = {
  readonly filter: DateFilter;
  readonly readDay: ReturnType<typeof createDayReader>;
  readonly value: unknown;
};

export const matchesDateFilter = ({
  filter,
  readDay,
  value,
}: MatchesDateFilterArgs) => {
  const { operator, value: from, value2: to } = filter;

  if (from === '') return true;

  const day = readDay(value);
  const start = readDay(from);

  if (day === undefined || start === undefined) return false;
  if (operator === 'after') return day > start;
  if (operator === 'before') return day < start;
  if (operator === 'onOrAfter') return day >= start;
  if (operator === 'onOrBefore') return day <= start;
  if (operator !== 'between' || to === undefined || to === '') {
    return day === start;
  }

  const end = readDay(to);

  return end !== undefined && day >= start && day <= end;
};
