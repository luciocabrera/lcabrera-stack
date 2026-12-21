import { describe, expect, it } from 'vite-plus/test';

import { isFiniteNumber } from './is-finite-number.util';

describe('isFiniteNumber', () => {
  it('accepts finite numbers, including zero and negative zero', () => {
    expect(isFiniteNumber(3.5)).toBe(true);
    expect(isFiniteNumber(0)).toBe(true);
    expect(isFiniteNumber(-0)).toBe(true);
  });

  it('rejects NaN and the infinities', () => {
    expect(isFiniteNumber(Number.NaN)).toBe(false);
    expect(isFiniteNumber(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isFiniteNumber(Number.NEGATIVE_INFINITY)).toBe(false);
  });

  it('rejects a numeric string and other non-numbers', () => {
    expect(isFiniteNumber('5')).toBe(false);
    expect(isFiniteNumber(undefined)).toBe(false);
  });
});
