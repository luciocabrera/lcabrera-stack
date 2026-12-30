import * as stylex from '@stylexjs/stylex';

import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const quickControlStyles = stylex.create({
  control: {
    minHeight: { default: null, [touchText.coarsePointer]: '44px' },
    minWidth: 0,
    width: '100%',
  },
});
