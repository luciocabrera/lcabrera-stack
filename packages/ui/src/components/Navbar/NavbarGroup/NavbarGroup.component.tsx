import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import type { NavbarGroupProps } from './NavbarGroup.types';

import { styles as navbarStyles } from '../Navbar.stylex';
import { NavbarItem } from '../NavbarItem';
import { useGroupFold } from './hooks/useGroupFold.hook';
import { useIsGroupCurrent } from './hooks/useIsGroupCurrent.hook';
import { styles } from './NavbarGroup.stylex';
import { NavbarGroupHeading } from './NavbarGroupHeading/NavbarGroupHeading.component';

export const NavbarGroup = ({
  followedBy,
  group,
  isCompact,
  isFirst,
  orientation,
  size,
}: NavbarGroupProps) => {
  const headingId = useId();
  const listId = useId();
  const { isOpen, onToggle } = useGroupFold(group);
  const isCurrent = useIsGroupCurrent(group.items);
  const isHorizontal = orientation === 'horizontal';
  const hasHeading = !isCompact && !isHorizontal;
  const hasSeparators = isCompact && !isHorizontal;
  const isFolded = hasHeading && !isOpen;

  return (
    <li
      {...stylex.props(
        styles.group,
        isHorizontal && styles.groupHorizontal,
        hasSeparators && !isFirst && styles.separatorBefore,
        hasSeparators &&
          followedBy !== undefined &&
          followedBy !== 'group' &&
          styles.separatorAfter,
      )}
    >
      {Boolean(hasHeading) && (
        <NavbarGroupHeading
          id={headingId}
          isCollapsible={group.isCollapsible ?? true}
          isCurrent={isFolded && isCurrent}
          isOpen={isOpen}
          label={group.label}
          listId={listId}
          onToggle={onToggle}
          size={size}
        />
      )}
      <ul
        aria-label={hasHeading ? undefined : group.label}
        aria-labelledby={hasHeading ? headingId : undefined}
        hidden={isFolded}
        id={listId}
        {...stylex.props(
          navbarStyles.navbar,
          isHorizontal
            ? navbarStyles.navbarHorizontal
            : navbarStyles.navbarVertical,
          isCompact && navbarStyles.navbarCompact,
          isFolded && styles.listFolded,
        )}
      >
        {group.items.map((item) => (
          <NavbarItem
            isCompact={isCompact}
            item={item}
            key={`toolbar-item-${item.label}`}
            orientation={orientation}
            size={size}
          />
        ))}
      </ul>
    </li>
  );
};
