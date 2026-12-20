import { describe, expect, it } from 'vite-plus/test';

import { getUtcTimeOptions } from './getUtcTimeOptions.util';

const minutes = { hour: 'numeric', minute: '2-digit' };

describe('getUtcTimeOptions', () => {
  it.each([
    { expected: undefined, value: '2026-03-04T00:00:00Z' },
    { expected: minutes, value: '2026-03-04T05:00:00Z' },
    { expected: minutes, value: '2026-03-04T00:30:00Z' },
    {
      expected: { ...minutes, second: '2-digit' },
      value: '2026-03-04T00:00:05Z',
    },
    {
      expected: {
        ...minutes,
        fractionalSecondDigits: 3,
        second: '2-digit',
      },
      value: '2026-03-04T00:00:00.010Z',
    },
  ])('answers the time parts $value needs', ({ expected, value }) => {
    expect(getUtcTimeOptions(new Date(value))).toStrictEqual(expected);
  });
});
