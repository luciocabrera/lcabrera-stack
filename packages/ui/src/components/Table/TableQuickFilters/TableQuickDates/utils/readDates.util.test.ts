import { describe, expect, it } from 'vite-plus/test';

import { readDates } from './readDates.util';

describe('readDates', () => {
  it('reads the days of a filter as they are', () => {
    expect(
      readDates({ operator: 'onOrAfter', type: 'date', value: '0202-05-01' }),
    ).toStrictEqual({ from: '0202-05-01', to: '' });
  });

  it('reads nothing from a range without its end', () => {
    expect(
      readDates({ operator: 'between', type: 'date', value: '2026-05-01' }),
    ).toBeUndefined();
  });

  it('reads nothing without a filter', () => {
    expect(readDates(undefined)).toBeUndefined();
  });
});
