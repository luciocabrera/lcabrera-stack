import * as stylex from '@stylexjs/stylex';

import { agendaVars } from './Agenda.vars.stylex';

export const agendaTheme = stylex.createTheme(agendaVars, {
  slotHeight: '3rem',
  todayBackground: 'lavender',
});

export const agendaFixtureStyles = stylex.create({
  root: { gap: 0 },
});
