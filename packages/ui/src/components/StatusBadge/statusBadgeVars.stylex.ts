/**
 * What a badge takes from the place it is drawn in: a table cell makes it fit the row and gives the neutral tone an edge, since its fill can match the row's.
 */

import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const statusBadgeVars = stylex.defineVars({
  neutralEdge: 'transparent',
  paddingBlock: spacing.xs,
});
