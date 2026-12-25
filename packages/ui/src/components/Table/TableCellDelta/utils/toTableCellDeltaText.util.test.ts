import { describe, expect, it } from 'vite-plus/test';

import { toTableCellDeltaText } from './toTableCellDeltaText.util';

describe('toTableCellDeltaText', () => {
  it.each([
    { direction: 'decrease', expected: '▼ 0.2' },
    { direction: 'increase', expected: '▲ 0.2' },
    { direction: 'unchanged', expected: '±0.2' },
  ] as const)(
    'writes a $direction with its glyph',
    ({ direction, expected }) => {
      expect(toTableCellDeltaText({ direction, magnitude: '0.2' })).toBe(
        expected,
      );
    },
  );
});
