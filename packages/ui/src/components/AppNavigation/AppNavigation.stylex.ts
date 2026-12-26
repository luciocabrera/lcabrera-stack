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
    flex: '1 1 auto',
    gap: spacing.sm,
    alignItems: 'stretch',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minWidth: 0,
  },
  footerButtonExpanded: {
    justifyContent: 'flex-start',
    textAlign: 'start',
    width: '100%',
  },
  footerControl: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    justifyItems: 'center',
  },
  footerDensityCompact: {
    marginInline: `calc(${spacing.xs} - ${spacing.sm})`,
  },
  footerDensityLarge: {
    marginInline: `calc(${spacing.md} - ${spacing.sm})`,
  },
  footerThemeIcon: {
    paddingBlock: 0,
    alignSelf: 'center',
    maxWidth: '100%',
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
