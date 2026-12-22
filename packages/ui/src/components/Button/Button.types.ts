import type { StyleXStyles } from '@stylexjs/stylex';
import type {
  ComponentPropsWithRef,
  MouseEventHandler,
  ReactNode,
} from 'react';

import type {
  DesignSystemColor,
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

export type ButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'color' | 'onClick'
> & {
  readonly customStylex?: StyleXStyles;
  readonly icon?: ReactNode;
  readonly isBusy?: boolean;
  readonly isDisabled?: boolean;
  readonly isIconOnly?: boolean;
  readonly onClick?: (() => void) | MouseEventHandler<HTMLButtonElement>;
  readonly orientation?: DesignSystemOrientation;
  readonly size?: DesignSystemSize;
  readonly tooltipContent?: ReactNode;
  readonly tooltipPlacement?: 'bottom' | 'left' | 'right' | 'top';
  readonly variant?: DesignSystemColor;
};
