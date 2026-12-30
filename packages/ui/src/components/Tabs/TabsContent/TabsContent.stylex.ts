import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  gutter: {
    scrollbarGutter: 'stable',
  },
  panelEdges: {
    scrollbarGutter: 'stable both-edges',
    scrollbarWidth: 'thin',
    overflowX: 'hidden',
  },
  sharedEdges: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
  },
  tabContent: {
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
  tabPanelClosed: {
    display: 'none',
  },
  tabPanelFlush: {
    paddingInline: 0,
  },
  tabPanelInPanel: {
    paddingInline: `max(2px, calc(${spacing.sm} - (100cqi - 100%) / 2))`,
  },
});
