// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { isPhoneWide } from './isPhoneWide.service';

type BoxArgs = { readonly rootFontSize: string; readonly width: number };

const boxOf = ({ rootFontSize, width }: BoxArgs) => {
  const box = document.createElement('div');

  document.documentElement.style.fontSize = rootFontSize;
  vi.spyOn(box, 'clientWidth', 'get').mockReturnValue(width);

  return box;
};

afterEach(() => {
  document.documentElement.removeAttribute('style');
});

describe('isPhoneWide', () => {
  it.each([
    { expected: true, rootFontSize: '16px', width: 479 },
    { expected: false, rootFontSize: '16px', width: 480 },
    { expected: true, rootFontSize: '20px', width: 599 },
    { expected: false, rootFontSize: '20px', width: 600 },
    { expected: true, rootFontSize: '', width: 479 },
    { expected: false, rootFontSize: '', width: 480 },
  ])(
    'is $expected at $width with a root font of "$rootFontSize"',
    ({ expected, ...box }) => {
      expect(isPhoneWide(boxOf(box))).toBe(expected);
    },
  );

  it('is false without a box', () => {
    expect(isPhoneWide(null)).toBe(false);
  });
});
