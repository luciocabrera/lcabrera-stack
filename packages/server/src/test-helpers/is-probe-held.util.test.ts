import { describe, expect, it } from 'vite-plus/test';

import { isProbeHeld } from './is-probe-held.util.ts';

describe('isProbeHeld', () => {
  it.each([
    { code: undefined, held: true, rowCount: 0 },
    { code: '42501', held: true, rowCount: 0 },
    { code: undefined, held: false, rowCount: 1 },
    { code: '22P02', held: false, rowCount: 0 },
    { code: '23503', held: false, rowCount: 0 },
  ])(
    'holds a probe that must reach no row: $held for $code with $rowCount rows',
    ({ code, held, rowCount }) => {
      expect(isProbeHeld({ expect: 'none', outcome: { code, rowCount } })).toBe(
        held,
      );
    },
  );

  it.each([
    { code: '42501', held: true, rowCount: 0 },
    { code: undefined, held: false, rowCount: 0 },
    { code: undefined, held: false, rowCount: 1 },
    { code: '23502', held: false, rowCount: 0 },
    { code: '22P02', held: false, rowCount: 0 },
  ])(
    'holds a probe that must be refused: $held for $code with $rowCount rows',
    ({ code, held, rowCount }) => {
      expect(
        isProbeHeld({ expect: 'refusal', outcome: { code, rowCount } }),
      ).toBe(held);
    },
  );

  it.each([
    { code: undefined, held: true, rowCount: 1 },
    { code: undefined, held: true, rowCount: 3 },
    { code: undefined, held: false, rowCount: 0 },
    { code: '42501', held: false, rowCount: 0 },
    { code: '42501', held: false, rowCount: 1 },
  ])(
    'holds a probe that must find rows: $held for $code with $rowCount rows',
    ({ code, held, rowCount }) => {
      expect(isProbeHeld({ expect: 'some', outcome: { code, rowCount } })).toBe(
        held,
      );
    },
  );
});
