import { describe, expect, it } from 'vite-plus/test';

import { toTableCellCallArgs } from './toTableCellCallArgs.util';

const ROW = { score: 3 };

describe('toTableCellCallArgs', () => {
  it('formats the value by the column and passes the rest through', () => {
    expect(
      toTableCellCallArgs({
        col: {
          dataType: 'number',
          format: { number: { minimumFractionDigits: 1 } },
          key: 'score',
          label: 'Score',
        },
        locale: 'es',
        params: { a: 1 },
        row: ROW,
        value: 3,
      }),
    ).toStrictEqual({
      formatted: '3,0',
      locale: 'es',
      params: { a: 1 },
      row: ROW,
      value: 3,
    });
  });

  it('formats by the value’s detected type when the column names none', () => {
    expect(
      toTableCellCallArgs({
        col: { key: 'score', label: 'Score' },
        locale: 'en-US',
        params: undefined,
        row: ROW,
        value: 'no_show',
      }).formatted,
    ).toBe('no_show');
  });
});
