import * as stylex from '@stylexjs/stylex';

import type { NavbarGroupListProps } from './NavbarGroupList.types';

import { styles as navbarStyles } from '../../Navbar.stylex';
import { NavbarItem } from '../../NavbarItem';
import { styles } from '../NavbarGroup.stylex';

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
      navbarStyles.navbar,
      orientation === 'horizontal'
        ? navbarStyles.navbarHorizontal
        : navbarStyles.navbarVertical,
      isCompact && navbarStyles.navbarCompact,
      isFolded && styles.listFolded,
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
