import type { StyleXStyles } from '@stylexjs/stylex';
import type { MouseEventHandler, ReactNode } from 'react';

export type BoundsRect = {
  readonly bottom: number;
  readonly height: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly width: number;
};

export type MenuPosition = {
  readonly left: number;
  readonly top: number;
};

export type TableActionsPopoverProps = {
  readonly ariaLabel: string;
  readonly children: (renderProps: TableActionsPopoverRenderProps) => ReactNode;
  readonly customStylex?: StyleXStyles;
  /** Names the menu and makes it a dialog, for content that is more than a list of buttons. */
  readonly dialogLabel?: string;
  readonly isDisabled?: boolean;
  readonly isEnabled?: boolean;
  readonly label: ReactNode;
  /** Draws the button in place of the ⋮ one. */
  readonly renderTrigger?: (props: TableActionsTriggerProps) => ReactNode;
  readonly triggerStylex?: StyleXStyles;
};

export type TableActionsTriggerProps = {
  readonly isExpanded: boolean;
  readonly menuId: string;
  readonly onClick: MouseEventHandler<HTMLButtonElement>;
  /** Goes on the button with `onClick`: a press on it then does not count as one outside the open menu. */
  readonly popoverTarget: string;
  readonly triggerId: string;
};

type TableActionsPopoverRenderProps = {
  readonly closeMenu: () => void;
  readonly isPlaced: boolean;
};
