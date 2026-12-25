/**
 * The variables a theme sets to size and colour an agenda.
 * Each one stays unset until a theme sets it, and the agenda then draws its own value.
 */

import * as stylex from '@stylexjs/stylex';

export const agendaVars = stylex.defineVars({
  closedBackground: 'initial',
  columnMinWidth: 'initial',
  eventRadius: 'initial',
  headerBackground: 'initial',
  hourLineColor: 'initial',
  lineColor: 'initial',
  openBackground: 'initial',
  slotHeight: 'initial',
  timeColumnWidth: 'initial',
  timeOffBackground: 'initial',
  todayBackground: 'initial',
});
