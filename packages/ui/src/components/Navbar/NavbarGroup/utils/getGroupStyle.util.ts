import type { NavbarGroupProps } from '../NavbarGroup.types';

import { groupStyles } from '../NavbarGroup.stylex';

type GetGroupStyleArgs = Pick<
  NavbarGroupProps,
  'followedBy' | 'isCompact' | 'isFirst' | 'orientation'
>;

export const getGroupStyle = ({
  followedBy,
  isCompact,
  isFirst,
  orientation,
}: GetGroupStyleArgs) => {
  if (orientation === 'horizontal') {
    return [groupStyles.inlineBox];
  }

  const before = isCompact
    ? groupStyles.separatorBefore
    : groupStyles.gapBefore;
  const after = isCompact ? groupStyles.separatorAfter : groupStyles.gapAfter;
  const isBeforeItem = followedBy === 'button' || followedBy === 'link';

  return [groupStyles.group, !isFirst && before, isBeforeItem && after];
};
