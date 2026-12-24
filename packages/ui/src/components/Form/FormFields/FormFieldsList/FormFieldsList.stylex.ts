import * as stylex from '@stylexjs/stylex';

import { formFooterVars } from '#ui/components/Form/FormBody/formFooter.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';

const revealAboveFooter = stylex.keyframes({
  from: { clipPath: 'inset(-100vmax -100vmax calc(100% + 1px) -100vmax)' },
  to: { clipPath: 'inset(-100vmax -100vmax 1px -100vmax)' },
});

export const styles = stylex.create({
  gutter: {
    scrollbarGutter: 'stable',
  },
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
        revealAboveFooter,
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
