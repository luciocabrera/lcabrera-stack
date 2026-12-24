import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  labelledControl: {
    textAlign: 'start',
    width: '100%',
  },

  navbarItem: {
    flex: '0 0 auto',
    display: 'flex',
  },

  navbarItemCompact: {
    justifyContent: 'center',
  },

  navbarItemCompactEmbedded: {
    width: spacing.lg,
  },

  navbarItemCompactLg: {
    width: spacing.xxl,
  },

  navbarItemCompactMd: {
    width: '2.5rem',
  },

  navbarItemCompactMini: {
    width: '1.75rem',
  },

  navbarItemCompactSm: {
    width: spacing.xl,
  },

  navbarItemResponsive: {
    flex: {
      default: '0 0 auto',
      '@container navbar (max-width: 400px)': '1 1 100%',
    },
  },
});
