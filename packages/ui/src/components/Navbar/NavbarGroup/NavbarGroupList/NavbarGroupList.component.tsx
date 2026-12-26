import * as stylex from '@stylexjs/stylex';

import type { NavbarGroupListProps } from './NavbarGroupList.types';

import { styles } from '../../Navbar.stylex';
import { NavbarItem } from '../../NavbarItem';
import { groupStyles } from '../NavbarGroup.stylex';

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
    {...stylex.props(
      styles.navbar,
      orientation === 'horizontal'
        ? styles.navbarHorizontal
        : styles.navbarVertical,
      isCompact && styles.navbarCompact,
      isFolded && groupStyles.listFolded,
    )}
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
