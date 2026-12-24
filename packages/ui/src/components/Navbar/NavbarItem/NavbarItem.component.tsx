import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { NavLink } from '#ui/components/NavLink';

import type { NavbarItemProps } from './NavbarItem.types';

import { getCompactControlStyle } from '../utils/getCompactControlStyle.util';
import { styles } from './NavbarItem.stylex';
import { getCompactItemStyle } from './utils/getCompactItemStyle.util';
import { toControlProps } from './utils/toControlProps.util';

export const NavbarItem = ({
  isCompact,
  item,
  orientation,
  size,
}: NavbarItemProps) => {
  const resolvedSize = item.size ?? size;
  const isIconOnly = item.isIconOnly ?? isCompact;
  const sharedControlProps = {
    'aria-label': item['aria-label'] ?? (isIconOnly ? item.label : undefined),
    customStylex: [
      isIconOnly
        ? getCompactControlStyle(resolvedSize)
        : styles.labelledControl,
      item.customStylex,
    ],
    icon: item.icon,
    isIconOnly,
    orientation: item.orientation ?? orientation,
    size: resolvedSize,
    tooltipContent:
      item.tooltipContent ?? (isIconOnly ? item.label : undefined),
    tooltipPlacement: item.tooltipPlacement ?? ('right' as const),
    variant: item.variant,
  };

  return (
    <li
      {...stylex.props(
        styles.navbarItem,
        orientation === 'horizontal' && styles.navbarItemResponsive,
        isIconOnly && styles.navbarItemCompact,
        isIconOnly && getCompactItemStyle(resolvedSize),
      )}
    >
      {item.type === 'button' ? (
        <Button {...toControlProps(item)} {...sharedControlProps} type='button'>
          {item.label}
        </Button>
      ) : (
        <NavLink {...toControlProps(item)} {...sharedControlProps}>
          {item.label}
        </NavLink>
      )}
    </li>
  );
};
