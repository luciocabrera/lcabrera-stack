import * as stylex from '@stylexjs/stylex';

import type { NavbarGroupProps } from './NavbarGroup.types';

import { NavbarFoldableGroup } from './NavbarFoldableGroup/NavbarFoldableGroup.component';
import { NavbarGroupList } from './NavbarGroupList/NavbarGroupList.component';
import { getGroupStyle } from './utils/getGroupStyle.util';

export const NavbarGroup = ({
  followedBy,
  group,
  isCompact,
  isFirst,
  orientation,
  size,
}: NavbarGroupProps) => (
  <li
    {...stylex.props(
      getGroupStyle({ followedBy, isCompact, isFirst, orientation }),
    )}
  >
    {isCompact || orientation === 'horizontal' ? (
      <NavbarGroupList
        aria-label={group.label}
        isCompact={isCompact}
        items={group.items}
        orientation={orientation}
        size={size}
      />
    ) : (
      <NavbarFoldableGroup group={group} size={size} />
    )}
  </li>
);
