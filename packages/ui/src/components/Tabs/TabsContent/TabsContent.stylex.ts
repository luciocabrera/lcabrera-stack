import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  tabContent: {
    // Reserve space for scrollbar on both edges to keep content visually centered
    scrollbarGutter: 'stable both-edges',
    flex: '1',
    overflow: 'auto',
    minHeight: 0,
  },
  tabPanel: {
    outline: {
      ':focus-visible': `2px solid ${colors.borderFocus}`,
    },
    paddingInline: spacing.sm,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    outlineOffset: '-2px',
    height: '100%',
    width: '100%',
  },
  tabPanelFlush: {
    paddingInline: 0,
  },
});
