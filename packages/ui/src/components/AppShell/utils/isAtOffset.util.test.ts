// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { isAtOffset } from './isAtOffset.util';

describe('isAtOffset', () => {
  it.each([
    { expected: true, scrollTop: 899 },
    { expected: true, scrollTop: 901 },
    { expected: false, scrollTop: 898 },
    { expected: false, scrollTop: 902 },
  ])('answers $expected at $scrollTop for 900', ({ expected, scrollTop }) => {
    const container = document.createElement('div');

    container.scrollTop = scrollTop;

    expect(isAtOffset({ container, top: 900 })).toBe(expected);
  });
});
