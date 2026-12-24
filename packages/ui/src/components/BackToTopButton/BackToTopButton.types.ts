import type { StyleXStyles } from '@stylexjs/stylex';

export type BackToTopButtonProps = {
  /** Applied last, after the shown and hidden states. */
  readonly customStylex?: StyleXStyles;
  /** The id of a focusable element that takes focus after the click, without scrolling. */
  readonly focusTargetId?: string;
  /** The button's accessible name. */
  readonly label: string;
};
