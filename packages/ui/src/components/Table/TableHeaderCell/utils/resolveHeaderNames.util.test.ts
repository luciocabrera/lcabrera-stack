import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { resolveHeaderNames } from './resolveHeaderNames.util';

type Row = Record<string, unknown>;

const PAID: TableColumn<Row> = {
  headerGroupLabel: 'Paid',
  key: 'paid:sum',
  label: 'Sum',
  measure: { fn: 'sum' },
};

type NamesOfArgs = {
  readonly column?: TableColumn<Row>;
  readonly hasColumnHeading: boolean;
};

const namesOf = ({ column = PAID, hasColumnHeading }: NamesOfArgs) =>
  resolveHeaderNames({
    column,
    hasColumnHeading,
    locale: 'en-US',
    translations: DEFAULT_TRANSLATIONS,
  });

describe('resolveHeaderNames', () => {
  it('shows the function of a measure under the band', () => {
    expect(namesOf({ hasColumnHeading: false })).toStrictEqual({
      ariaLabel: 'Paid Sum',
      controlsLabel: 'Sum',
      label: 'Sum',
    });
  });

  it('shows the column alone and keeps the function in the names', () => {
    expect(namesOf({ hasColumnHeading: true })).toStrictEqual({
      ariaLabel: 'Sum of Paid',
      controlsLabel: 'Sum of Paid',
      label: 'Paid',
    });
  });

  it('leaves a column that is no measure alone', () => {
    expect(
      namesOf({
        column: { key: 'status', label: 'Status' },
        hasColumnHeading: true,
      }),
    ).toStrictEqual({
      ariaLabel: undefined,
      controlsLabel: 'Status',
      label: 'Status',
    });
  });
});
