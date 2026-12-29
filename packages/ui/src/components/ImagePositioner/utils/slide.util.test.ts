import { describe, expect, it } from 'vite-plus/test';

import { fromSlide, toSlide } from './slide.util';

describe('slide', () => {
  it.each([
    { center: 0.8, slide: 0 },
    { center: 0.5, slide: 50 },
    { center: 0.2, slide: 100 },
  ])('reads a centre of $center as $slide and back', ({ center, slide }) => {
    expect(toSlide({ center, extent: 0.4 })).toBe(slide);
    expect(fromSlide({ extent: 0.4, slide })).toBeCloseTo(center);
  });

  it('still slides in the least room there can be', () => {
    expect(toSlide({ center: 0.5000005, extent: 0.999999 })).toBeCloseTo(0);
  });

  it('is in the middle when there is no room to move', () => {
    expect(toSlide({ center: 0.5, extent: 1 })).toBe(50);
    expect(fromSlide({ extent: 1, slide: 90 })).toBeCloseTo(0.5);
  });
});
