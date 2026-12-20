import { describe, expect, it } from 'vite-plus/test';

import { toHexGroups } from './to-hex-groups.util.ts';

describe('toHexGroups', () => {
  it.each([
    { groups: [8193, 3512, 0, 11], text: '2001:db8:0:b' },
    { groups: [65_535], text: 'ffff' },
    { groups: [], text: '' },
  ])('writes $groups as $text', ({ groups, text }) => {
    expect(toHexGroups(groups)).toBe(text);
  });
});
