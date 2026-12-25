/**
 * Theme variables for `ScrollProgress`. Each is unset until a theme sets it,
 * so the line falls back to its own colour and thickness where it is drawn.
 */

import * as stylex from '@stylexjs/stylex';

export const scrollProgressVars = stylex.defineVars({
  color: 'initial',
  thickness: 'initial',
});
