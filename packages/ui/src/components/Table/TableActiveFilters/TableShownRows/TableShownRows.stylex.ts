import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';

import { activeFiltersLine } from '../activeFiltersLine.stylex';

export const styles = stylex.create({
  count: {
    flexShrink: 0,
    fontWeight: typography.fontWeightMedium,
    whiteSpace: 'nowrap',
  },
  long: {
    display: { default: null, [activeFiltersLine.narrow]: 'none' },
  },
  short: {
    display: { default: 'none', [activeFiltersLine.narrow]: 'inline' },
  },
});
