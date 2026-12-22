import * as stylex from '@stylexjs/stylex';

import { linkItemStyles } from '#ui/components/NavLink/NavLink.stylex';
import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const local = stylex.create({
  guide: {
    gap: spacing.xl,
    color: colors.textPrimary,
    display: 'flex',
    flexDirection: 'column',
    lineHeight: typography.lineHeightNormal,
  },
  indexTopics: {
    padding: 0,
    gap: spacing.xs,
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    marginBlockEnd: 0,
    marginBlockStart: spacing.sm,
  },
  links: {
    margin: 0,
    columnGap: spacing.lg,
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing.xs,
  },
  list: {
    margin: 0,
    gap: spacing.xs,
    display: 'flex',
    flexDirection: 'column',
    paddingInlineStart: spacing.lg,
  },
  question: {
    gap: spacing.xxs,
    display: 'flex',
    flexDirection: 'column',
  },
  section: {
    gap: spacing.sm,
    display: 'flex',
    flexDirection: 'column',
    paddingBlockStart: spacing.lg,
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    scrollMarginTop: spacing.md,
  },
});

export const styles = {
  ...local,
  anchor: linkItemStyles.inline.link,
};
