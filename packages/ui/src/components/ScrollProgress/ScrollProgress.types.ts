import type { StyleXStyles } from '@stylexjs/stylex';

export type ScrollProgressFollows = 'element' | 'page';

export type ScrollProgressProps = {
  /** Applied last, after the line's own styles. */
  readonly customStylex?: StyleXStyles;
  /** `'page'` by default. `'element'` follows the element carrying `scrollProgressStyles.followed`. */
  readonly follows?: ScrollProgressFollows;
};
