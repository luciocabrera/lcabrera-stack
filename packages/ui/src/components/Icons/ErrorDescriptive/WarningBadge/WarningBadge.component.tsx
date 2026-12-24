import * as stylex from '@stylexjs/stylex';

import { styles } from './WarningBadge.stylex';

export const WarningBadge = () => (
  <g transform='translate(240,70)'>
    <g {...stylex.props(styles.bounce)}>
      <circle {...stylex.props(styles.badge)} cx='0' cy='0' r='14' />
      <rect
        {...stylex.props(styles.mark)}
        height='8'
        rx='1'
        width='3'
        x='-1.5'
        y='-6'
      />
      <circle {...stylex.props(styles.mark)} cx='0' cy='6' r='2.2' />
    </g>
  </g>
);
