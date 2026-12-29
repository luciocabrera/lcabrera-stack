// @vitest-environment jsdom

import { expect, it, vi } from 'vite-plus/test';

import { focusInPlace } from './focusInPlace.util';

it('focuses the element without a scroll', () => {
  const button = document.createElement('button');
  const focus = vi.spyOn(button, 'focus');

  focusInPlace(button);

  expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
});

it('does nothing for an element that is gone', () => {
  expect(() => {
    focusInPlace(null);
  }).not.toThrow();
});
