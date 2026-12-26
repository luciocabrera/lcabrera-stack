import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ButtonProps } from '#ui/components/Button/Button.types';
import type { NavLinkProps } from '#ui/components/NavLink/NavLink.types';
import type {
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

export type NavbarButtonConfig = Omit<ButtonProps, 'children' | 'width'> & {
  readonly icon?: ReactNode;
  readonly label: string;
  readonly type: 'button';
};

export type NavbarControlConfig = NavbarButtonConfig | NavbarLinkConfig;

export type NavbarGroupConfig = {
  /** Keys the remembered fold, so it must be unique in the list and must not change with the language. */
  readonly id: string;
  /** Defaults to `true`. With `false`, the label is a plain heading and the items always show. */
  readonly isCollapsible?: boolean;
  /** Defaults to `true`. Applies until the reader folds or unfolds the group. */
  readonly isInitiallyOpen?: boolean;
  /** A group with no items renders nothing. */
  readonly items: readonly NavbarControlConfig[];
  readonly label: string;
  readonly type: 'group';
};

export type NavbarItemConfig = NavbarControlConfig | NavbarGroupConfig;

export type NavbarLinkConfig = Omit<NavLinkProps, 'children' | 'className'> & {
  readonly icon?: ReactNode;
  readonly label: string;
  readonly type: 'link';
  readonly variant?: NonNullable<ButtonProps['variant']>;
};

export type NavbarProps = ComponentPropsWithoutRef<'nav'> & {
  readonly isCompact?: boolean;
  readonly items: readonly NavbarItemConfig[];
  readonly orientation?: DesignSystemOrientation;
  readonly size?: DesignSystemSize;
};
