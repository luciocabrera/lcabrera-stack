import { describe, expect, it } from 'vite-plus/test';

import { formatPlainDate } from './formatPlainDate.util';

describe('formatPlainDate', () => {
  it.each([
    { at: 'midnight', expected: '2026-03-29', wallTime: Date.UTC(2026, 2, 29) },
    {
      at: 'a minute before the next day',
      expected: '2026-03-29',
      wallTime: Date.UTC(2026, 2, 29, 23, 59),
    },
    {
      at: 'the start of a year',
      expected: '2027-01-01',
      wallTime: Date.UTC(2027, 0, 1, 0, 0),
    },
  ])('writes a wall time at $at as $expected', ({ expected, wallTime }) => {
    expect(formatPlainDate(wallTime)).toBe(expected);
  });
});
