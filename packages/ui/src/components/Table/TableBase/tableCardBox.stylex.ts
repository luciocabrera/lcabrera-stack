/**
 * The box of a card in a narrow container: a `<tr>`, or the `<tbody>` of a row with several lines.
 */

import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

import { tableCards } from './tableCards.stylex';
import { tableDensityVars } from './tableDensity.stylex';

export const tableCardBoxStyles = stylex.create({
  box: {
    paddingBlock: { default: null, [tableCards.narrow]: spacing.sm },
    paddingInline: {
      default: null,
      [tableCards.narrow]: tableDensityVars.bodyPaddingInline,
    },
    alignItems: { default: null, [tableCards.narrow]: 'flex-start' },
    columnGap: { default: null, [tableCards.narrow]: spacing.sm },
    flexWrap: { default: null, [tableCards.narrow]: 'wrap' },
    rowGap: { default: null, [tableCards.narrow]: spacing.xxs },
  },
});
