import { describe, expect, it } from 'vite-plus/test';

import { countFittingChips } from './countFittingChips.util';

const SIZES = { gap: 10, leastWidth: 60, moreWidth: 40 };

describe('countFittingChips', () => {
  it.each([
    { available: 330, kind: 'all when they just fit', shown: 3 },
    { available: 329, kind: 'fewer, with room for the count', shown: 2 },
    { available: 260, kind: 'the ones that just leave that room', shown: 2 },
    { available: 259, kind: 'one less without that room', shown: 1 },
    { available: 100, kind: 'one that is cut', shown: 1 },
    { available: 99, kind: 'none when too little of it would show', shown: 0 },
  ])('shows $kind', ({ available, shown }) => {
    expect(
      countFittingChips({ ...SIZES, available, widths: [100, 100, 100] }),
    ).toBe(shown);
  });

  it('shows a first chip that is wider than the room, cut', () => {
    expect(
      countFittingChips({ ...SIZES, available: 200, widths: [300, 100] }),
    ).toBe(1);
  });

  it('counts none without chips', () => {
    expect(countFittingChips({ ...SIZES, available: 0, widths: [] })).toBe(0);
  });
});
