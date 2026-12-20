// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { hasScrollMovedTrigger } from './hasScrollMovedTrigger.util';

const setup = ({ left = 20, top = 80 } = {}) => {
  const panel = document.createElement('div');
  const anchorElement = document.createElement('div');
  panel.append(anchorElement);
  anchorElement.getBoundingClientRect = () => ({ left, top }) as DOMRect;

  return { anchorElement, anchorRect: { left: 20, top: 80 }, panel };
};

describe('hasScrollMovedTrigger', () => {
  it.each([{ top: 40 }, { left: 0 }])(
    'is true when a container of the trigger moved it: %o',
    (moved) => {
      const { panel, ...args } = setup(moved);

      expect(hasScrollMovedTrigger({ ...args, target: panel })).toBe(true);
    },
  );

  it('is false while the trigger is still where it was', () => {
    const { panel, ...args } = setup();

    expect(hasScrollMovedTrigger({ ...args, target: panel })).toBe(false);
  });

  it('is false when something that does not hold the trigger scrolled', () => {
    const { panel, ...args } = setup({ top: 40 });
    const sibling = document.createElement('div');
    panel.append(sibling);

    expect(hasScrollMovedTrigger({ ...args, target: sibling })).toBe(false);
    expect(hasScrollMovedTrigger({ ...args, target: globalThis.window })).toBe(
      false,
    );
  });
});
