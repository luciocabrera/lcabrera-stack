import * as stylex from '@stylexjs/stylex';

import type { NavbarGroupListProps } from './NavbarGroupList.types';

import { NavbarItem } from '../../NavbarItem';
import { getGroupListStyle } from '../utils/getGroupListStyle.util';

export const NavbarGroupList = ({
  isCompact,
  isFolded = false,
  items,
  orientation,
  size,
  ...props
}: NavbarGroupListProps) => (
  <ul
    {...props}
    hidden={isFolded}
    {...stylex.props(getGroupListStyle({ isCompact, isFolded, orientation }))}
  >
    {items.map((item) => (
      <NavbarItem
        isCompact={isCompact}
        item={item}
        key={`toolbar-item-${item.label}`}
        orientation={orientation}
        size={size}
      />
    ))}
  </ul>
);
