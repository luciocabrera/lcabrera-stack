import { describe, expect, it } from 'vite-plus/test';

import { groupStyles } from '../NavbarGroup.stylex';
import { getGroupStyle } from './getGroupStyle.util';

const COMPACT = {
  followedBy: undefined,
  isCompact: true,
  isFirst: true,
  orientation: 'vertical',
} as const;

describe('getGroupStyle', () => {
  it('draws no box of its own in a horizontal Navbar', () => {
    expect(getGroupStyle({ ...COMPACT, orientation: 'horizontal' })).toEqual([
      groupStyles.inlineBox,
    ]);
  });

  it('sets a group with a heading apart by space instead of a separator', () => {
    expect(
      getGroupStyle({
        ...COMPACT,
        followedBy: 'link',
        isCompact: false,
        isFirst: false,
      }),
    ).toEqual([groupStyles.group, groupStyles.gapBefore, groupStyles.gapAfter]);
  });

  it('adds no space at the ends of the list or twice between two groups', () => {
    expect(
      getGroupStyle({ ...COMPACT, followedBy: 'group', isCompact: false }),
    ).toEqual([groupStyles.group, false, false]);
  });

  it.each([
    { after: false, followedBy: undefined },
    { after: false, followedBy: 'group' },
    { after: groupStyles.separatorAfter, followedBy: 'button' },
    { after: groupStyles.separatorAfter, followedBy: 'link' },
  ] as const)(
    'separates a compact group from a following $followedBy',
    ({ after, followedBy }) => {
      expect(getGroupStyle({ ...COMPACT, followedBy })).toEqual([
        groupStyles.group,
        false,
        after,
      ]);
    },
  );

  it('separates a compact group from what comes before it', () => {
    expect(getGroupStyle({ ...COMPACT, isFirst: false })).toEqual([
      groupStyles.group,
      groupStyles.separatorBefore,
      false,
    ]);
  });
});
