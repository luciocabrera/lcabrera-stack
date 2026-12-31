import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { skeleton } from '#ui/design-system/tokens/commons.stylex';
import { scrollRoomVars } from '#ui/design-system/tokens/scrollRoom.stylex';

export const styles = stylex.create({
  option: {
    gap: spacing.sm,
    overflow: 'hidden',
    paddingBlock: spacing.xxs,
    paddingInline: `max(2px, calc(${spacing.sm} - (${scrollRoomVars.outerWidth} - 100%) / 2))`,
    alignItems: 'center',
    backgroundColor: {
      default: colors.surfacePrimary,
      ':nth-child(even)': colors.surfaceStripe,
    },
    boxSizing: 'border-box',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'flex-start',
    borderBottomColor: colors.borderPrimary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    height: '32px',
    minHeight: '32px',
    minWidth: 0, // Allow flex children to shrink below content size
  },
  optionDisabled: {
    cursor: 'default',
    pointerEvents: 'none',
  },
});

export const skeletonStyles = {
  placeholderBar: skeleton.placeholderBar,
  shimmerWave: skeleton.shimmerWave,
};
