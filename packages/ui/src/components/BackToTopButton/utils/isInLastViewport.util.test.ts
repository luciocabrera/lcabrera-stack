import { describe, expect, it } from 'vite-plus/test';

import { isInLastViewport } from './isInLastViewport.util';

const VIEWPORT = 800;

describe('isInLastViewport', () => {
  it.each([
    { documentHeight: VIEWPORT, scrollTop: 0 },
    { documentHeight: VIEWPORT * 2, scrollTop: VIEWPORT },
  ])(
    'is false at the end of a page $documentHeight px long, no more than two viewports',
    ({ documentHeight, scrollTop }) => {
      expect(
        isInLastViewport({
          documentHeight,
          scrollTop,
          viewportHeight: VIEWPORT,
        }),
      ).toBe(false);
    },
  );

  it.each([
    { expected: false, scrollTop: 0 },
    { expected: false, scrollTop: 1199 },
    { expected: false, scrollTop: 1200 },
    { expected: true, scrollTop: 1201 },
    { expected: true, scrollTop: 2000 },
  ])(
    'is $expected at $scrollTop px down a page of 2800 px, whose last viewport starts at 2000 px',
    ({ expected, scrollTop }) => {
      expect(
        isInLastViewport({
          documentHeight: 2800,
          scrollTop,
          viewportHeight: VIEWPORT,
        }),
      ).toBe(expected);
    },
  );

  it('shows on a page one pixel longer than two viewports, once it is scrolled past its first pixel', () => {
    expect([
      isInLastViewport({
        documentHeight: VIEWPORT * 2 + 1,
        scrollTop: 1,
        viewportHeight: VIEWPORT,
      }),
      isInLastViewport({
        documentHeight: VIEWPORT * 2 + 1,
        scrollTop: 2,
        viewportHeight: VIEWPORT,
      }),
    ]).toStrictEqual([false, true]);
  });
});
