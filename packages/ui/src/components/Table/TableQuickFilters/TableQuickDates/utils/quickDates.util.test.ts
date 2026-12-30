import { describe, expect, it } from 'vite-plus/test';

import type { ColumnFilter, DateFilter } from '#ui/types/filterOperators.types';

import {
  areDatesWhole,
  parseDatesText,
  readDatesText,
  toDatesFilter,
  toDatesText,
} from './quickDates.util';

const MAY = '2026-05-01';
const JUNE = '2026-06-30';

const date = (filter: Omit<DateFilter, 'type'>): ColumnFilter => ({
  ...filter,
  type: 'date',
});

describe('quick dates', () => {
  it.each([
    {
      filter: date({ operator: 'between', value: MAY, value2: JUNE }),
      text: `${MAY}/${JUNE}`,
    },
    {
      filter: date({ operator: 'onOrAfter', value: MAY }),
      text: `${MAY}/`,
    },
    {
      filter: date({ operator: 'onOrBefore', value: JUNE }),
      text: `/${JUNE}`,
    },
    { filter: undefined, text: '' },
  ])('reads and writes "$text" the same way', ({ filter, text }) => {
    expect(readDatesText(filter)).toBe(text);
    expect(toDatesFilter(text)).toStrictEqual(filter);
    expect(toDatesText(parseDatesText(text))).toBe(text);
  });

  it('shows one day as both ends', () => {
    expect(readDatesText(date({ operator: 'equals', value: MAY }))).toBe(
      `${MAY}/${MAY}`,
    );
  });

  it.each([
    { filter: date({ operator: 'after', value: MAY }), kind: 'after a day' },
    { filter: date({ operator: 'before', value: MAY }), kind: 'before a day' },
    {
      filter: date({ operator: 'between', value: MAY }),
      kind: 'a range without its end',
    },
    {
      filter: date({ operator: 'onOrAfter', value: `${MAY}T10:00` }),
      kind: 'a time',
    },
    {
      filter: { operator: 'isEmpty', type: 'empty' } as const,
      kind: 'an empty value',
    },
  ])('holds nothing for $kind', ({ filter }) => {
    expect(readDatesText(filter)).toBe('');
  });

  it.each([
    { from: '0202-05-01', isWhole: false, to: '' },
    { from: '', isWhole: false, to: '0002-05-01' },
    { from: '12026-05-01', isWhole: false, to: '' },
    { from: MAY, isWhole: true, to: JUNE },
    { from: '', isWhole: true, to: '' },
  ])('takes "$from" to "$to" as whole: $isWhole', ({ from, isWhole, to }) => {
    expect(areDatesWhole({ from, to })).toBe(isWhole);
  });
});
