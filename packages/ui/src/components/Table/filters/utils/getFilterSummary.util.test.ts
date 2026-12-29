import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext/TranslationsContext.constants';

import { getFilterSummary } from './getFilterSummary.util';

type Column = Pick<
  TableColumn<Record<string, unknown>>,
  'dataType' | 'filterOptionsDescriptor' | 'format'
>;

type Example = {
  readonly column?: Column;
  readonly filter: ColumnFilter;
  readonly summary: string;
};

const STATUS: Column = {
  filterOptionsDescriptor: {
    kind: 'static',
    labels: { cancelled: 'Cancelled', 'no-show': 'Did not come' },
    values: ['cancelled', 'no-show', 'other'],
  },
};

const PRICE: Column = {
  dataType: 'currency',
  format: { currency: { currency: 'EUR' } },
};

const EXAMPLES: readonly Example[] = [
  {
    filter: { operator: 'contains', type: 'text', value: ' oak ' },
    summary: 'Contains oak',
  },
  {
    filter: { operator: 'equals', type: 'text', value: 'oak' },
    summary: 'oak',
  },
  {
    column: STATUS,
    filter: { operator: 'notEquals', type: 'text', value: 'no-show' },
    summary: 'Does not equal Did not come',
  },
  {
    column: STATUS,
    filter: { operator: 'equals', type: 'text', value: 'no-show' },
    summary: 'Did not come',
  },
  {
    column: STATUS,
    filter: { operator: 'contains', type: 'text', value: 'no-show' },
    summary: 'Contains no-show',
  },
  {
    column: STATUS,
    filter: { type: 'select', value: 'cancelled' },
    summary: 'Cancelled',
  },
  {
    column: STATUS,
    filter: { type: 'multiSelect', values: ['cancelled', 'other'] },
    summary: 'Cancelled, other',
  },
  {
    column: STATUS,
    filter: {
      operator: 'notEquals',
      type: 'multiSelect',
      values: ['cancelled', 'no-show'],
    },
    summary: 'Does not equal Cancelled, Did not come',
  },
  {
    filter: { operator: 'onOrAfter', type: 'date', value: '2027-01-03' },
    summary: 'On or after Jan 3, 2027',
  },
  {
    filter: {
      operator: 'between',
      type: 'date',
      value: '2027-01-03',
      value2: '2027-01-09',
    },
    summary: 'Jan 3, 2027 to Jan 9, 2027',
  },
  {
    filter: { operator: 'greaterThan', type: 'number', value: 1500 },
    summary: 'Greater than 1,500',
  },
  {
    column: PRICE,
    filter: { operator: 'between', type: 'number', value: 10, value2: 20 },
    summary: '€ 10.00 to € 20.00',
  },
  { filter: { type: 'boolean', value: false }, summary: 'False' },
  { filter: { type: 'boolean', value: true }, summary: 'True' },
  {
    filter: { operator: 'isEmpty', type: 'empty' },
    summary: 'Is empty',
  },
];

const readInSpanish = (filter: ColumnFilter) =>
  getFilterSummary({
    column: {},
    filter,
    locale: 'es',
    translations: DEFAULT_TRANSLATIONS,
  });

describe('getFilterSummary', () => {
  it.each(EXAMPLES)('reads $summary', ({ column = {}, filter, summary }) => {
    expect(
      getFilterSummary({
        column,
        filter,
        locale: 'en-US',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBe(summary);
  });

  it.each<{ readonly filter: ColumnFilter | undefined; readonly name: string }>(
    [
      {
        filter: { operator: 'contains', type: 'text', value: '  ' },
        name: 'a blank text',
      },
      { filter: undefined, name: 'no filter' },
    ],
  )('says nothing about $name', ({ filter }) => {
    expect(
      getFilterSummary({
        column: {},
        filter,
        locale: 'en-US',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBeUndefined();
  });

  it('writes dates and numbers for the locale it is given', () => {
    expect(
      readInSpanish({ operator: 'equals', type: 'number', value: 12_500.5 }),
    ).toBe('12.500,5');
    expect(
      readInSpanish({ operator: 'equals', type: 'date', value: '2027-01-03' }),
    ).toBe('3 ene 2027');
  });
});
