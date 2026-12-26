import * as stylex from '@stylexjs/stylex';

import type { NavbarProps } from './Navbar.types';

import { styles } from './Navbar.stylex';
import { NavbarGroup } from './NavbarGroup';
import { NavbarItem } from './NavbarItem';
import { isShownItem } from './utils/isShownItem.util';

export const Navbar = ({
  isCompact = false,
  items,
  orientation = 'vertical',
  size = 'md',
  ...props
}: NavbarProps) => {
  const shownItems = items.filter(isShownItem);

  return (
    <nav
      {...props}
      {...stylex.props(
        styles.navbar,
        orientation === 'horizontal'
          ? styles.navbarHorizontal
          : styles.navbarVertical,
        isCompact && styles.navbarCompact,
      )}
    >
      <ul
        {...stylex.props(
          styles.navbar,
          orientation === 'horizontal'
            ? styles.navbarHorizontal
            : styles.navbarVertical,
          isCompact && styles.navbarCompact,
        )}
      >
        {shownItems.map((item, index) =>
          item.type === 'group' ? (
            <NavbarGroup
              followedBy={shownItems[index + 1]?.type}
              group={item}
              isCompact={isCompact}
              isFirst={index === 0}
              key={`toolbar-group-${item.id}`}
              orientation={orientation}
              size={size}
            />
          ) : (
            <NavbarItem
              isCompact={isCompact}
              item={item}
              key={`toolbar-item-${item.label}`}
              orientation={orientation}
              size={size}
            />
          ),
        )}
      </ul>
    </nav>
  );
};
