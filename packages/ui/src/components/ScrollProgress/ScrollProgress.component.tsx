import * as stylex from '@stylexjs/stylex';

import type { ScrollProgressProps } from './ScrollProgress.types';

import { styles } from './ScrollProgress.stylex';

export const ScrollProgress = ({
  customStylex,
  follows = 'page',
}: ScrollProgressProps) => (
  <div
    aria-hidden='true'
    {...stylex.props(styles.line, styles[follows], customStylex)}
  />
);
