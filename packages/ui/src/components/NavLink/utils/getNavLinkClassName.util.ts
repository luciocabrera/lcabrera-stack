import type { StyleXStyles } from '@stylexjs/stylex';

import type {
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

import type { NavLinkVariant } from '../NavLink.types';

import { linkItemStyles } from '../NavLink.stylex';
import { getClassName } from './getClassName.util';
import { getInlineClassName } from './getInlineClassName.util';

type GetNavLinkClassNameArgs = {
  readonly activeStylex?: StyleXStyles;
  readonly customStylex?: StyleXStyles;
  readonly isActive: boolean;
  readonly isBusy: boolean;
  readonly isCollapsible: boolean;
  readonly isIconOnly: boolean;
  readonly isPending: boolean;
  readonly orientation: DesignSystemOrientation;
  readonly size: DesignSystemSize;
  readonly variant: NavLinkVariant;
};

export const getNavLinkClassName = ({
  activeStylex,
  customStylex,
  isActive,
  isBusy,
  isCollapsible,
  isIconOnly,
  isPending,
  orientation,
  size,
  variant,
}: GetNavLinkClassNameArgs) => {
  const overrides = [customStylex, isActive && activeStylex];

  return variant === 'inline'
    ? getInlineClassName({
        customStylex: overrides,
        isActive,
        isBusy,
        isPending,
        styles: linkItemStyles,
      })
    : getClassName({
        customStylex: overrides,
        isActive,
        isBusy,
        isCollapsible,
        isIconOnly,
        orientation,
        size,
        styles: linkItemStyles,
        variant,
      });
};
