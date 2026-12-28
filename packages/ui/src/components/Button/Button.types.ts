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
  /** Defaults to `true`. With `false`, the children are the button's own flex items, spaced by its `gap`, with no ellipsis and no collapse to the icon; an icon-only button keeps the label. */
  readonly hasLabelWrapper?: boolean;
  readonly icon?: ReactNode;
  /** Applied last to the box around `icon`. */
  readonly iconStylex?: StyleXStyles;
  /** Keeps the focus, with `aria-disabled`, and ignores a press and Enter, so a submit button does not send its form. */
  readonly isBusy?: boolean;
  readonly isDisabled?: boolean;
  readonly isIconOnly?: boolean;
  /** Applied last to the label that wraps the children. */
  readonly labelStylex?: StyleXStyles;
  readonly onClick?: (() => void) | MouseEventHandler<HTMLButtonElement>;
  readonly orientation?: DesignSystemOrientation;
  readonly size?: DesignSystemSize;
  readonly tooltipContent?: ReactNode;
  readonly tooltipPlacement?: 'bottom' | 'left' | 'right' | 'top';
  readonly variant?: DesignSystemColor;
};
