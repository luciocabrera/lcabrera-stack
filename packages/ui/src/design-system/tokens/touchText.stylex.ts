/**
 * The condition for a touch screen and the smallest text a control has there.
 * Safari on an iPhone zooms into the page when a field with smaller text gets the focus.
 */

import * as stylex from '@stylexjs/stylex';

export const touchText = stylex.defineConsts({
  coarsePointer: '@media (pointer: coarse)',
  minFontSize: '16px',
});
