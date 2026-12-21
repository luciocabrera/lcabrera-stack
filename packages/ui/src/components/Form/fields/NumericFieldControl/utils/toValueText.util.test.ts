import { describe, expect, it } from 'vite-plus/test';

import { toValueText } from './toValueText.util';

describe('toValueText', () => {
  it.each([
    { expected: '45.5', value: 45.5 },
    { expected: '0', value: 0 },
    { expected: 'NaN', value: Number.NaN },
    { expected: '12.50', value: '12.50' },
  ])('writes $value as "$expected"', ({ expected, value }) => {
    expect(toValueText(value)).toBe(expected);
  });

  it.each([undefined, true, { amount: 1 }])(
    'writes %s as an empty text',
    (value) => {
      expect(toValueText(value)).toBe('');
    },
  );
});
