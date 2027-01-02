import * as stylex from '@stylexjs/stylex';

/** `display` is `table-cell` while every column has a width of its own: an empty cell at the end of each row then takes the room they leave. */
export const tableFillerVars = stylex.defineVars({
  display: 'none',
});
