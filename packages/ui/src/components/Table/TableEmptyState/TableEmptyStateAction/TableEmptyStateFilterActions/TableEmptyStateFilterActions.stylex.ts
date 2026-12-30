import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const NARROW = '@container (width < 24rem)';

export const styles = stylex.create({
  action: {
    minHeight: {
      [NARROW]: '44px',
      default: null,
      [touchText.coarsePointer]: '44px',
    },
    width: 'auto',
  },
  actions: {
    gap: spacing.sm,
    alignItems: { [NARROW]: 'stretch', default: 'center' },
    display: 'flex',
    flexDirection: { [NARROW]: 'column', default: 'row' },
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  container: {
    alignSelf: 'stretch',
    containerType: 'inline-size',
  },
});
