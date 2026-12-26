import { describe, expect, it } from 'vite-plus/test';

import { isGroupOpen } from './isGroupOpen.util';

describe('isGroupOpen', () => {
  it.each([
    { fold: undefined, group: {}, isOpen: true },
    { fold: undefined, group: { isInitiallyOpen: false }, isOpen: false },
    { fold: 'collapsed', group: {}, isOpen: false },
    { fold: 'expanded', group: { isInitiallyOpen: false }, isOpen: true },
    { fold: 'collapsed', group: { isCollapsible: false }, isOpen: true },
    {
      fold: undefined,
      group: { isCollapsible: false, isInitiallyOpen: false },
      isOpen: true,
    },
  ] as const)(
    'is $isOpen with the fold $fold and $group',
    ({ fold, group, isOpen }) => {
      expect(isGroupOpen({ fold, group })).toBe(isOpen);
    },
  );
});
