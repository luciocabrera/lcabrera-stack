import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode, RefObject } from 'react';

export type ModalProps = {
  /** The `id` of the element that describes the dialog. */
  readonly 'aria-describedby'?: string;
  /** Names the dialog when it has no `title`. */
  readonly 'aria-label'?: string;
  readonly bodyStylex?: StyleXStyles;
  readonly children: ReactNode;
  readonly customStylex?: StyleXStyles;
  readonly footer?: ReactNode;
  /** Receives focus when the dialog opens. Unset, the browser focuses the first focusable element, the close button when there is a `title`. */
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
  readonly isOpen: boolean;
  /** Called on Escape and by the close button. The modal stays open until `isOpen` is false. */
  readonly onClose: () => void;
  readonly title?: string;
};
