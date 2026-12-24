import * as stylex from '@stylexjs/stylex';

import { spacing, zIndex } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  footer: {
    gap: spacing.md,
    paddingBlock: spacing.sm,
    paddingInline: 0,
    backgroundColor: {
      default: colors.backgroundPrimary,
      '@container form-footer not scroll-state(stuck: block-end)':
        'transparent',
    },
    display: 'flex',
    justifyContent: 'flex-end',
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
  sticky: {
    container: 'form-footer / scroll-state',
    flexShrink: 0,
    insetBlockEnd: 0,
    position: 'sticky',
    zIndex: zIndex.base,
  },
  tabbed: {
    paddingInline: spacing.sm,
  },
});
