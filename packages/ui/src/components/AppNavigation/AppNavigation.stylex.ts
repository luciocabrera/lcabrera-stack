import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { scrollRoomVars } from '#ui/design-system/tokens/scrollRoom.stylex';

export const styles = stylex.create({
  bodyContent: {
    paddingBlock: spacing.sm,
    paddingInline: `max(0px, calc(${spacing.sm} - (${scrollRoomVars.outerWidth} - 100%) / 2))`,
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
    paddingBlock: spacing.xs,
    paddingInline: `max(0px, calc(${spacing.xs} - (${scrollRoomVars.outerWidth} - 100%) / 2))`,
  },
  bodyDensityLarge: {
    paddingBlock: spacing.md,
    paddingInline: `max(0px, calc(${spacing.md} - (${scrollRoomVars.outerWidth} - 100%) / 2))`,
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
