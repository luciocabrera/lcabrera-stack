// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { canReachOffset } from './canReachOffset.util';

const containerOf = (scrollHeight: number) => {
  const container = document.createElement('div');

  Object.defineProperties(container, {
    clientHeight: { value: 500 },
    scrollHeight: { value: scrollHeight },
  });

  return container;
};

describe('canReachOffset', () => {
  it.each([
    { expected: true, scrollHeight: 1401 },
    { expected: true, scrollHeight: 1399 },
    { expected: false, scrollHeight: 1398 },
  ])(
    'is $expected for 900 in 500 px of $scrollHeight px',
    ({ expected, scrollHeight }) => {
      expect(
        canReachOffset({ container: containerOf(scrollHeight), top: 900 }),
      ).toBe(expected);
    },
  );
});
