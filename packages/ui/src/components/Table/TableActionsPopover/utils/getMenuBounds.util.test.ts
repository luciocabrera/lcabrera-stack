// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { getMenuBounds } from './getMenuBounds.util';

const viewport = { height: 800, width: 1200 };

describe('getMenuBounds', () => {
  it('is as wide as the table and as high as the window', () => {
    const containerElement = document.createElement('div');
    containerElement.getBoundingClientRect = () =>
      new DOMRect(40, 300, 500, 90);

    expect(getMenuBounds({ containerElement, viewport })).toEqual({
      bottom: 800,
      height: 800,
      left: 40,
      right: 540,
      top: 0,
      width: 500,
    });
  });

  it('is the window without a table', () => {
    expect(getMenuBounds({ containerElement: null, viewport })).toEqual({
      bottom: 800,
      height: 800,
      left: 0,
      right: 1200,
      top: 0,
      width: 1200,
    });
  });
});
