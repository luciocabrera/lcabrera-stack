import * as stylex from '@stylexjs/stylex';

import type { ColorSwatchProps } from './ColorSwatch.types';

import { styles } from './ColorSwatch.stylex';

export const ColorSwatch = ({ color }: ColorSwatchProps) => (
  <span
    aria-hidden='true'
    {...stylex.props(
      styles.swatch,
      color === '' ? styles.empty : styles.fill(color),
    )}
  />
);
