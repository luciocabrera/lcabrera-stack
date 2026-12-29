import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const TOUCH_TARGET = '44px';

export const styles = stylex.create({
  box: {
    position: 'relative',
    width: '100%',
  },
  clear: {
    position: 'absolute',
    transform: 'translateY(-50%)',
    minHeight: { default: null, [touchText.coarsePointer]: TOUCH_TARGET },
    minWidth: { default: null, [touchText.coarsePointer]: TOUCH_TARGET },
    right: { default: spacing.xs, [touchText.coarsePointer]: 0 },
    top: '50%',
  },
  field: {
    gap: spacing.xs,
    display: 'flex',
    flexBasis: '14rem',
    flexDirection: 'column',
    flexGrow: 1,
    maxWidth: '28rem',
    minWidth: 0,
  },
  input: {
    minHeight: { default: null, [touchText.coarsePointer]: TOUCH_TARGET },
    paddingRight: {
      default: spacing.xl,
      [touchText.coarsePointer]: TOUCH_TARGET,
    },
    width: '100%',
    '::-webkit-search-cancel-button': { display: 'none' },
  },
});
