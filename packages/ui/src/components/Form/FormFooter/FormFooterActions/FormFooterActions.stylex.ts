import * as stylex from '@stylexjs/stylex';

import { formFooterVars } from '#ui/components/Form/FormBody/formFooter.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  footer: {
    gap: spacing.md,
    paddingBlock: spacing.sm,
    paddingInline: 0,
    display: 'flex',
    justifyContent: 'flex-end',
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
  sticky: {
    flexShrink: 0,
    insetBlockEnd: 0,
    position: {
      default: null,
      '@supports (animation-timeline: view()) and (container-type: scroll-state)':
        formFooterVars.position,
    },
  },
  tabbed: {
    paddingInline: spacing.sm,
  },
});
