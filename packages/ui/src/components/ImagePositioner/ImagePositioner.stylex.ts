import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  button: {
    minHeight: '2.75rem',
    width: 'fit-content',
  },
  buttonAtStart: {
    cursor: 'not-allowed',
  },
  buttonLabelAtStart: {
    opacity: 0.6,
  },
  preview: (width: number) => ({
    inlineSize: `${width}px`,
  }),
  previews: {
    gap: spacing.md,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
  },
  root: {
    margin: 0,
    padding: 0,
    borderStyle: 'none',
    gap: spacing.sm,
    display: 'flex',
    flexDirection: 'column',
    inlineSize: '100%',
    maxInlineSize: '17.5rem',
    minInlineSize: 0,
  },
});
