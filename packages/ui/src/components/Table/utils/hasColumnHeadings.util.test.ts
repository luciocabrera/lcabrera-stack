import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { hasColumnHeadings } from './hasColumnHeadings.util';

type Row = Record<string, unknown>;

const KEY: TableColumn<Row> = { key: 'status', label: 'Status' };

const PAID: TableColumn<Row> = {
  headerGroupLabel: 'Paid',
  key: 'paid:sum',
  label: 'Sum',
  measure: { fn: 'sum' },
};

const DUE: TableColumn<Row> = {
  ...PAID,
  headerGroupLabel: 'Due',
  key: 'due:sum',
};

describe('hasColumnHeadings', () => {
  it('is on for measures of different columns, next to columns that are none', () => {
    expect(
      hasColumnHeadings({
        columns: [KEY, { ...KEY, key: 'place' }, PAID, DUE],
        measureHeadings: 'column',
      }),
    ).toBe(true);
  });

  it.each(['function', undefined] as const)(
    'is off when the setting is %s',
    (measureHeadings) => {
      expect(hasColumnHeadings({ columns: [PAID], measureHeadings })).toBe(
        false,
      );
    },
  );

  it('is off when two measures would get the same heading', () => {
    expect(
      hasColumnHeadings({
        columns: [PAID, { ...PAID, key: 'paid:avg', measure: { fn: 'avg' } }],
        measureHeadings: 'column',
      }),
    ).toBe(false);
  });

  it('is off when an app puts a band over a column that is no measure', () => {
    expect(
      hasColumnHeadings({
        columns: [{ ...KEY, headerGroupLabel: 'Progress' }, PAID],
        measureHeadings: 'column',
      }),
    ).toBe(false);
  });

  it('is off under a column axis, whose values are the headings', () => {
    expect(
      hasColumnHeadings({
        columns: [{ ...PAID, measure: { axisHeader: '2026', fn: 'sum' } }],
        measureHeadings: 'column',
      }),
    ).toBe(false);
  });
});
