import { describe, expect, it } from 'vite-plus/test';

import { isSamePosition } from './isSamePosition.util';

const START = { size: 0.5, x: 0.4, y: 0.3 };

describe('isSamePosition', () => {
  it.each([{ size: 0.6 }, { x: 0.6 }, { y: 0.6 }])(
    'tells positions apart by %j',
    (other) => {
      expect(
        isSamePosition({ first: START, second: { ...START, ...other } }),
      ).toBe(false);
    },
  );

  it('compares both positions to four decimals', () => {
    const exact = { size: 1 / 3, x: 1 / 3, y: 1 / 3 };
    const rounded = { size: 0.3333, x: 0.3333, y: 0.3333 };

    expect(isSamePosition({ first: exact, second: rounded })).toBe(true);
    expect(isSamePosition({ first: rounded, second: exact })).toBe(true);
  });

  it('leaves out what else a visible part carries', () => {
    const part = { ...START, height: 0.5, width: 0.5 };

    expect(isSamePosition({ first: part, second: START })).toBe(true);
  });
});
