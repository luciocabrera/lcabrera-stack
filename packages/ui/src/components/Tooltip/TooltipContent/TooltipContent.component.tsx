import * as stylex from '@stylexjs/stylex';

import type { TooltipContentProps } from './TooltipContent.types';

import { ARROW_STYLES } from './TooltipContent.constants';
import { styles } from './TooltipContent.stylex';
import { getArrowStyle } from './utils/getArrowStyle.util';

export const TooltipContent = ({
  anchorName,
  arrowOffset,
  children,
  customStylex,
  id,
  isAriaHidden,
  isVisible,
  placement,
  ref,
}: TooltipContentProps) => {
  return (
    <div
      aria-hidden={isAriaHidden ? true : undefined}
      id={id}
      popover='manual'
      ref={ref}
      role='tooltip'
      {...stylex.props(
        styles.tooltip(anchorName),
        styles[placement],
        isVisible ? styles.tooltipVisible : undefined,
        customStylex,
      )}
    >
      <span
        {...stylex.props(
          styles.arrow,
          ARROW_STYLES[placement],
          arrowOffset !== undefined &&
            getArrowStyle({ arrowOffset, placement }),
        )}
      />
      {children}
    </div>
  );
};
