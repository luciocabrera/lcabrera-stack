import * as stylex from '@stylexjs/stylex';

import { scrollProgressVars } from '#ui/design-system/tokens/scrollProgress.stylex';

export const lineTheme = stylex.createTheme(scrollProgressVars, {
  color: '#c2410c',
  thickness: '4px',
});

export const lineStyles = stylex.create({
  faded: {
    opacity: 0.5,
  },
});
