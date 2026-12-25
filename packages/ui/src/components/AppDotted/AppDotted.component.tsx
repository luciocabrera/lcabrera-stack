import * as stylex from '@stylexjs/stylex';

import type { AppDottedProps } from './AppDotted.types';

import { styles } from './AppDotted.stylex';

export const AppDotted = ({ children, onScroll, ref }: AppDottedProps) => {
  return (
    <div onScroll={onScroll} ref={ref} {...stylex.props(styles.dottedWrapper)}>
      {children}
    </div>
  );
};
