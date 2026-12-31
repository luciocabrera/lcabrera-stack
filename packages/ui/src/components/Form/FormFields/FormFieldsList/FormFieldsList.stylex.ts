import * as stylex from '@stylexjs/stylex';

import { formFooterVars } from '#ui/components/Form/FormBody/formFooter.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  region: {
    flex: '1 1 auto',
    animationFillMode: {
      default: null,
      '@supports (animation-timeline: view()) and (container-type: scroll-state)':
        'backwards',
    },
    animationName: {
      default: null,
      '@supports (animation-timeline: view()) and (container-type: scroll-state)':
        formFooterVars.fieldsAnimation,
    },
    animationTimeline: {
      default: null,
      '@supports (animation-timeline: view()) and (container-type: scroll-state)': `view(block calc(100% - ${formFooterVars.blockSize} + 1px) calc(${formFooterVars.blockSize} - 1px))`,
    },
    animationTimingFunction: {
      default: null,
      '@supports (animation-timeline: view()) and (container-type: scroll-state)':
        'linear',
    },
    minHeight: 0,
  },
  room: (barWidth: number) => ({
    marginInline: `calc(-1 * (${spacing.xxs} + ${barWidth}px))`,
  }),
  scroll: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
    paddingBlockEnd: spacing.md,
    paddingBlockStart: spacing.xxs,
    overflowY: 'auto',
  },
  stack: {
    gap: spacing.md,
    display: 'flex',
    flexDirection: 'column',
  },
});
