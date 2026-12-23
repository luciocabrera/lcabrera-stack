import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  bodyContent: {
    padding: spacing.sm,
  },
  brandText: {
    overflow: 'hidden',
    display: 'block',
    fontSize: typography.fontSizeXl,
    fontWeight: typography.fontWeightSemibold,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  bodyDensityCompact: {
    padding: spacing.xs,
  },
  bodyDensityLarge: {
    padding: spacing.md,
  },
  footer: {
    gap: spacing.sm,
    alignItems: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    width: '100%',
  },
  footerButtonExpanded: {
    width: '100%',
  },
  footerForm: {
    display: 'grid',
  },
  header: {
    padding: spacing.md,
    gap: spacing.md,
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    borderBottomColor: colors.borderPrimary,
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
  },
  headerDensityCompact: {
    padding: spacing.xs,
    gap: spacing.xs,
  },
  headerDensityLarge: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  headerDensitySmall: {
    padding: spacing.sm,
    gap: spacing.sm,
  },
  headerRow: {
    gap: spacing.sm,
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
  },
  sidebar: {
    display: {
      default: 'contents',
      '@media (max-width: 767px)': 'none',
    },
  },
});
