import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import type { DesignSystemSize } from '#ui/types/design-system.types';

export type SelectOption = {
  readonly label: string;
  readonly value: string;
};

export type SelectProps = Omit<
  ComponentPropsWithRef<'select'>,
  'children' | 'className' | 'size' | 'style'
> & {
  /** Styles the select, or the square around it when `icon` is set. */
  readonly customStylex?: StyleXStyles;
  /** Draws this icon in a 44px square in place of the chosen option, and ignores `size`. Name the select with `aria-label`. */
  readonly icon?: ReactNode;
  readonly label?: string;
  readonly options: readonly SelectOption[];
  readonly size?: DesignSystemSize;
};
