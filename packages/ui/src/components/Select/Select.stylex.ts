import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const TARGET = '44px';

export const styles = stylex.create({
  frame: {
    display: 'inline-grid',
    flexShrink: 0,
    height: TARGET,
    width: TARGET,
  },
  icon: {
    gridArea: '1 / 1',
    placeSelf: 'center',
    color: colors.textPrimary,
    fontSize: typography.fontSizeLg,
    lineHeight: 1,
    pointerEvents: 'none',
  },
  iconOnly: {
    gridArea: '1 / 1',
    padding: 0,
    borderColor: 'transparent',
    overflow: 'hidden',
    appearance: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.hover,
    },
    backgroundImage: 'none',
    color: 'transparent',
    paddingInlineEnd: 0,
    textIndent: TARGET,
    whiteSpace: 'nowrap',
    height: '100%',
  },
  option: {
    backgroundColor: colors.backgroundSecondary,
    color: colors.textPrimary,
    textIndent: 0,
  },
});
