import type { NavbarGroupProps } from '../NavbarGroup.types';

import { styles } from '../NavbarGroup.stylex';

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
    return [styles.group, styles.groupHorizontal];
  }

  if (!isCompact) {
    return [styles.group];
  }

  const isBeforeItem = followedBy === 'button' || followedBy === 'link';

  return [
    styles.group,
    !isFirst && styles.separatorBefore,
    isBeforeItem && styles.separatorAfter,
  ];
};
