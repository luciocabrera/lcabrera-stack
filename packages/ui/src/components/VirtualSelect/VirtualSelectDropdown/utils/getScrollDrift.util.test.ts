// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { getScrollDrift } from './getScrollDrift.util';

const setup = () => {
  const panel = document.createElement('div');
  const sibling = document.createElement('div');
  const anchorElement = document.createElement('div');
  panel.append(sibling, anchorElement);
  anchorElement.getBoundingClientRect = () =>
    ({ left: 22, top: 77 }) as DOMRect;

  return {
    args: {
      anchorElement,
      anchorRect: { left: 20, top: 80 },
      drift: { left: 1, top: -1 },
    },
    panel,
    sibling,
  };
};

describe('getScrollDrift', () => {
  it('adds the last move of the trigger to the earlier ones', () => {
    const { args, panel } = setup();

    expect(getScrollDrift({ ...args, target: panel })).toEqual({
      left: 3,
      top: -4,
    });
  });

  it('is nothing when what scrolled does not hold the trigger', () => {
    const { args, sibling } = setup();

    expect(getScrollDrift({ ...args, target: sibling })).toBeUndefined();
    expect(
      getScrollDrift({ ...args, target: globalThis.window }),
    ).toBeUndefined();
  });
});
