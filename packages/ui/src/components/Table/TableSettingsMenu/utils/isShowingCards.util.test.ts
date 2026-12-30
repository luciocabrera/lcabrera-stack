import { describe, expect, it } from 'vite-plus/test';

import { isShowingCards } from './isShowingCards.util';

describe('isShowingCards', () => {
  it.each([
    { expected: true, view: 'cards', widthRem: 200 },
    { expected: true, view: 'table', widthRem: 29.9 },
    { expected: false, view: 'table', widthRem: 30 },
    { expected: true, view: 'adaptive', widthRem: 47.9 },
    { expected: false, view: 'adaptive', widthRem: 48 },
  ] as const)(
    'is $expected for $view at $widthRem rem',
    ({ expected, view, widthRem }) => {
      expect(isShowingCards({ compactBelow: '48rem', view, widthRem })).toBe(
        expected,
      );
    },
  );
});
