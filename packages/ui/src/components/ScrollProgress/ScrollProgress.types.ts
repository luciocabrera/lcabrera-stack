import type {
  StyleXArray,
  StyleXStyles,
  Theme,
  VarGroup,
} from '@stylexjs/stylex';

export type ScrollProgressFollows = 'element' | 'page';

export type ScrollProgressProps = {
  /** Applied last, after the line's own styles, and takes a `stylex.createTheme` result alone or next to the styles. */
  readonly customStylex?: StyleXArray<
    StyleXStyles | Theme<VarGroup<Record<never, never>>>
  >;
  /** `'page'` by default. `'element'` follows the element carrying `scrollProgressStyles.followed`. */
  readonly follows?: ScrollProgressFollows;
};
