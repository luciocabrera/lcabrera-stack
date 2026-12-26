import type { NavbarGroupListProps } from '../NavbarGroupList/NavbarGroupList.types';

import { styles } from '../../Navbar.stylex';
import { groupStyles } from '../NavbarGroup.stylex';

type GetGroupListStyleArgs = Pick<
  NavbarGroupListProps,
  'isCompact' | 'isFolded' | 'orientation'
>;

export const getGroupListStyle = ({
  isCompact,
  isFolded,
  orientation,
}: GetGroupListStyleArgs) =>
  orientation === 'horizontal'
    ? [groupStyles.inlineBox]
    : [
        styles.navbar,
        styles.navbarVertical,
        isCompact && styles.navbarCompact,
        isFolded && groupStyles.listFolded,
      ];
