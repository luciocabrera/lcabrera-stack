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
    return [groupStyles.group, groupStyles.groupHorizontal];
  }

  if (!isCompact) {
    return [groupStyles.group];
  }

  const isBeforeItem = followedBy === 'button' || followedBy === 'link';

  return [
    groupStyles.group,
    !isFirst && groupStyles.separatorBefore,
    isBeforeItem && groupStyles.separatorAfter,
  ];
};
