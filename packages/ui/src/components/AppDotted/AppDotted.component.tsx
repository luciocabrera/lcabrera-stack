import * as stylex from '@stylexjs/stylex';

import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';

import type { AppDottedProps } from './AppDotted.types';

import { styles } from './AppDotted.stylex';

export const AppDotted = ({
  children,
  hasScrollRoom = false,
  onScroll,
  ref,
}: AppDottedProps) => {
  return (
    <div
      onScroll={onScroll}
      ref={ref}
      {...stylex.props(
        styles.dottedWrapper,
        hasScrollRoom && scrollRoom.bothEdges,
      )}
    >
      {children}
    </div>
  );
};
