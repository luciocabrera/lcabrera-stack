import * as stylex from '@stylexjs/stylex';

import {
  borderRadius,
  spacing,
  typography,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import { statusBadgeVars } from './statusBadgeVars.stylex';

const base = stylex.create({
  badge: {
    borderRadius: borderRadius.full,
    paddingBlock: statusBadgeVars.paddingBlock,
    paddingInline: spacing.sm,
    alignItems: 'center',
    display: 'inline-flex',
    fontSize: typography.fontSizeXs,
    fontWeight: typography.fontWeightSemibold,
    whiteSpace: 'nowrap',
    width: 'fit-content',
  },
});

const toneVariants = stylex.create({
  error: {
    backgroundColor: colors.errorBackground,
    color: colors.errorCardText,
  },
  info: {
    backgroundColor: colors.infoBackground,
    color: colors.infoCardText,
  },
  neutral: {
    backgroundColor: colors.backgroundTertiary,
    boxShadow: `inset 0 0 0 1px ${statusBadgeVars.neutralEdge}`,
    color: colors.textSecondary,
  },
  success: {
    backgroundColor: colors.successBackground,
    color: colors.successCardText,
  },
  warning: {
    backgroundColor: colors.warningBackground,
    color: colors.warningCardText,
  },
});

export const styles = {
  badge: base.badge,
  tone: toneVariants,
};
