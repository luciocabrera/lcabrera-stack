import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { withMeasureName } from './withMeasureName.util';

type Row = { readonly paid: number };

const SPANISH = {
  ...DEFAULT_TRANSLATIONS,
  aggregates: { ...DEFAULT_TRANSLATIONS.aggregates, sum: 'Suma' },
  grouping: {
    ...DEFAULT_TRANSLATIONS.grouping,
    aggregateOf: ({
      aggregate,
      column,
    }: {
      readonly aggregate: string;
      readonly column: string;
    }) => `${aggregate} de ${column}`,
  },
};

const MEASURE: TableColumn<Row> = {
  headerGroupLabel: 'Pagado',
  key: 'paid',
  label: 'Sum',
  measure: { fn: 'sum' },
};

const labelOf = (column: TableColumn<Row>) =>
  withMeasureName({ column, locale: 'es-ES', translations: SPANISH }).label;

describe('withMeasureName', () => {
  it('names the measured column in the words of the translations', () => {
    expect(labelOf(MEASURE)).toBe('Suma de Pagado');
  });

  it('keeps the value of the column axis after the name', () => {
    expect(
      labelOf({ ...MEASURE, measure: { axisHeader: 'Norte', fn: 'sum' } }),
    ).toBe('Suma de Pagado · Norte');
  });

  it('uses the function alone where no measured column is known', () => {
    expect(labelOf({ ...MEASURE, headerGroupLabel: undefined })).toBe('Suma');
  });

  it('is the label of the measured column alone where that is enough', () => {
    expect(
      withMeasureName({
        column: MEASURE,
        hasColumnHeading: true,
        locale: 'es-ES',
        translations: SPANISH,
      }).label,
    ).toBe('Pagado');
  });

  it('leaves the label of a declared column', () => {
    expect(
      labelOf({ headerGroupLabel: 'Pagado', key: 'paid', label: 'Paid' }),
    ).toBe('Paid');
  });
});
