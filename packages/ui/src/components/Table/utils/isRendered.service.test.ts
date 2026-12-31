// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vite-plus/test';

import { isRendered } from './isRendered.service';

describe('isRendered', () => {
  it.each([
    { boxes: 0, rendered: false },
    { boxes: 1, rendered: true },
  ])('is $rendered for an element with $boxes boxes', ({ boxes, rendered }) => {
    const element = document.createElement('button');
    vi.spyOn(element, 'getClientRects').mockReturnValue(
      Array.from({ length: boxes }, () => new DOMRect()) as never,
    );

    expect(isRendered(element)).toBe(rendered);
  });
});
