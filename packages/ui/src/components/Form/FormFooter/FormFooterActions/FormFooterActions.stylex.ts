import * as stylex from '@stylexjs/stylex';

import { spacing, zIndex } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  footer: {
    gap: spacing.md,
    paddingBlock: spacing.sm,
    paddingInline: 0,
    backgroundColor: {
      default: null,
      '@container form-footer scroll-state(stuck: block-end)':
        colors.backgroundPrimary,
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
    position: {
      default: null,
      '@supports (container-type: scroll-state)': 'sticky',
    },
    zIndex: zIndex.base,
  },
  tabbed: {
    paddingInline: spacing.sm,
  },
});
