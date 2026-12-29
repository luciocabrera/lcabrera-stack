import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type ArrowOffsetParams = {
  readonly placement: TooltipPlacement;
  readonly tooltipStart: number;
  readonly triggerCenter: number;
};

export type TooltipPlacement = 'bottom' | 'left' | 'right' | 'top';

export type TooltipProps = {
  readonly children: ReactNode;
  readonly content: ReactNode;
  /** Applied last to the box of the tooltip. */
  readonly customStylex?: StyleXStyles;
  /** Set when `children` is a component that renders a link, a button or a field, so that the trigger adds no tab stop or button role around it. A native element is recognized without it. The child then needs its own accessible description if `content` says more than its name. */
  readonly isChildInteractive?: boolean;
  /** Set by a container that takes focus for the trigger and is named by the same text: shown while true or hovered, with no role, tab stop, description or accessible text of its own. */
  readonly isOpen?: boolean;
  readonly placement?: TooltipPlacement;
};
