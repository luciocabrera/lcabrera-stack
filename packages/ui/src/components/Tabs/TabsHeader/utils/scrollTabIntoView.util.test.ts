import { describe, expect, it } from 'vite-plus/test';

import { scrollTabIntoView } from './scrollTabIntoView.util';

type BoxArgs = {
  readonly left: number;
  readonly right: number;
};

type ViewportArgs = BoxArgs & {
  readonly scrollLeft: number;
  readonly scrollWidth?: number;
};

const boxOf = ({ left, right }: BoxArgs) => ({ left, right }) as DOMRect;

const tabAt = ({ left, right }: BoxArgs) =>
  ({ getBoundingClientRect: () => boxOf({ left, right }) }) as HTMLElement;

const viewportAt = ({
  left,
  right,
  scrollLeft,
  scrollWidth = 1000,
}: ViewportArgs) =>
  ({
    clientWidth: right - left,
    getBoundingClientRect: () => boxOf({ left, right }),
    scrollLeft,
    scrollWidth,
  }) as HTMLElement;

describe('scrollTabIntoView', () => {
  it('leaves a tab already inside the viewport where it is', () => {
    const viewport = viewportAt({ left: 100, right: 400, scrollLeft: 50 });

    scrollTabIntoView({ tab: tabAt({ left: 120, right: 220 }), viewport });

    expect(viewport.scrollLeft).toBe(50);
  });

  it('scrolls back by the distance a tab starts before the viewport', () => {
    const viewport = viewportAt({ left: 100, right: 400, scrollLeft: 200 });

    scrollTabIntoView({ tab: tabAt({ left: 20, right: 120 }), viewport });

    expect(viewport.scrollLeft).toBe(120);
  });

  it('scrolls forward far enough to show a tab beside the arrow that then appears', () => {
    const viewport = viewportAt({ left: 100, right: 400, scrollLeft: 0 });

    scrollTabIntoView({ tab: tabAt({ left: 450, right: 550 }), viewport });

    expect(viewport.scrollLeft).toBe(174);
  });

  it.each([
    { expected: 74, right: 400 },
    { expected: 51, right: 377 },
    { expected: 50, right: 376 },
  ])(
    'keeps the arrow off a tab that ends at $right of 400',
    ({ expected, right }) => {
      const viewport = viewportAt({ left: 100, right: 400, scrollLeft: 50 });

      scrollTabIntoView({ tab: tabAt({ left: 300, right }), viewport });

      expect(viewport.scrollLeft).toBe(expected);
    },
  );

  it('reads both boxes from one origin, so a page offset moves neither', () => {
    const viewport = viewportAt({ left: 640, right: 940, scrollLeft: 80 });

    scrollTabIntoView({ tab: tabAt({ left: 700, right: 800 }), viewport });

    expect(viewport.scrollLeft).toBe(80);
  });

  it('does nothing without both a tab and a viewport', () => {
    const viewport = viewportAt({ left: 0, right: 300, scrollLeft: 40 });

    scrollTabIntoView({ tab: undefined, viewport });
    scrollTabIntoView({
      tab: tabAt({ left: 400, right: 500 }),
      viewport: undefined,
    });

    expect(viewport.scrollLeft).toBe(40);
  });

  it.each([
    { expected: false, left: 20, name: 'back', right: 120 },
    { expected: false, left: 120, name: 'nowhere', right: 220 },
    { expected: false, left: 300, name: 'nowhere', right: 376 },
    { expected: true, left: 450, name: 'forward', right: 550 },
  ])(
    'answers $expected after it scrolls $name',
    ({ expected, left, right }) => {
      const viewport = viewportAt({ left: 100, right: 400, scrollLeft: 200 });

      expect(scrollTabIntoView({ tab: tabAt({ left, right }), viewport })).toBe(
        expected,
      );
    },
  );

  it.each([
    { expected: false, scrollWidth: 499 },
    { expected: false, scrollWidth: 500 },
    { expected: true, scrollWidth: 501 },
  ])(
    'answers $expected for a tab at the edge of a strip of $scrollWidth, scrolled to 500',
    ({ expected, scrollWidth }) => {
      const viewport = viewportAt({
        left: 100,
        right: 400,
        scrollLeft: 200,
        scrollWidth,
      });

      expect(
        scrollTabIntoView({ tab: tabAt({ left: 300, right: 400 }), viewport }),
      ).toBe(expected);
    },
  );

  it('answers false without a tab', () => {
    const viewport = viewportAt({ left: 0, right: 300, scrollLeft: 40 });

    expect(scrollTabIntoView({ tab: undefined, viewport })).toBe(false);
  });
});
