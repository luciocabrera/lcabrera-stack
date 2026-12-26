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
  /** Set by a container that takes focus for the trigger and is named by the same text: shown while true or hovered, with no role, tab stop, description or accessible text of its own. */
  readonly isOpen?: boolean;
  readonly placement?: TooltipPlacement;
};
