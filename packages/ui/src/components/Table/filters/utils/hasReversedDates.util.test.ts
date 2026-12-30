import { describe, expect, it } from 'vite-plus/test';

import { hasReversedDates } from './hasReversedDates.util';

const MAY = '2026-05-01';
const JUNE = '2026-06-01';

describe('hasReversedDates', () => {
  it.each([
    { expected: true, from: JUNE, to: MAY },
    { expected: false, from: MAY, to: JUNE },
    { expected: false, from: MAY, to: MAY },
  ])('is $expected from $from to $to', ({ expected, from, to }) => {
    expect(
      hasReversedDates({
        operator: 'between',
        type: 'date',
        value: from,
        value2: to,
      }),
    ).toBe(expected);
  });

  it('is false for one open end and for no filter', () => {
    expect(
      hasReversedDates({ operator: 'onOrAfter', type: 'date', value: JUNE }),
    ).toBe(false);
    expect(
      hasReversedDates({ operator: 'onOrBefore', type: 'date', value: JUNE }),
    ).toBe(false);
    expect(hasReversedDates(undefined)).toBe(false);
  });
});
