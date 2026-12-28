import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  body: {
    gap: spacing.sm,
    flexGrow: 1,
  },
  dialog: {
    height: 'min(94vh, 1200px)',
    maxHeight: '94vh',
    width: 'min(96vw, 1340px)',
  },
  errors: {
    margin: 0,
    paddingInlineStart: spacing.lg,
  },
  footer: {
    display: 'grid',
    gridAutoColumns: {
      default: 'minmax(0, 12rem)',
      '@media (max-width: 767px)': '1fr',
    },
    gridAutoFlow: {
      default: 'column',
      '@media (max-width: 767px)': 'row',
    },
    justifyContent: 'end',
  },
  frame: {
    borderStyle: 'none',
    backgroundColor: colors.backgroundPrimary,
    position: 'absolute',
    height: '100%',
    left: 0,
    top: 0,
    width: '100%',
  },
  frameWidth: (width: string) => ({
    transform: `translateX(-50%) scale(min(1, tan(atan2(100cqw, ${width}))))`,
    transformOrigin: 'top center',
    height: `calc(100cqh / min(1, tan(atan2(100cqw, ${width}))))`,
    left: '50%',
    width,
  }),
  stage: {
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
    containerType: 'size',
    flexBasis: '50vh',
    flexGrow: 1,
    flexShrink: 0,
    position: 'relative',
  },
  toggle: {
    width: 'auto',
  },
  toggleOption: {
    flexBasis: 'auto',
    flexGrow: 0,
    width: 'auto',
  },
  toggles: {
    columnGap: spacing.lg,
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing.sm,
  },
});
