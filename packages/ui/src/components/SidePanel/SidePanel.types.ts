import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';

export type SidePanelPosition = 'left' | 'right';
export type SidePanelProps = ComponentPropsWithoutRef<'dialog'> & {
  readonly children: ReactNode;
  /** Closes a dialog panel on a press and release outside it, and on Escape without an overlay, through `cancel` then `onClose`, in a browser without `closedby` too; off by default and ignored while pinned. */
  readonly isLightDismiss?: boolean;
  readonly isOpen: boolean;
  readonly isPinned?: boolean;
  readonly isResizable?: boolean;
  readonly onClose?: () => void;
  /** Called on every frame of a drag; commit with `onWidthCommit`. */
  readonly onWidthChange?: (width: number) => void;
  /** Called once a resize gesture ends, for a consumer that persists it. */
  readonly onWidthCommit?: (width: number) => void;
  /** Called when the splitter is double-clicked; clear the stored width to restore `size`. */
  readonly onWidthReset?: () => void;
  readonly portalContainer?: RefObject<HTMLElement | null>;
  readonly position?: SidePanelPosition;
  /** Names what the splitter resizes, for a consumer whose panel is not "the panel". */
  readonly resizeLabel?: string;
  readonly shouldShowOverlay?: boolean;
  readonly size?: SidePanelSize;
  /** Overrides `size`, clamped to the panel's own band. */
  readonly width?: number;
};

export type SidePanelSize = 'lg' | 'md' | 'rail' | 'sm' | 'xs' | 'xxs';
