import * as stylex from '@stylexjs/stylex';

export const deviceVariables = stylex.defineVars({
  page: {
    default: 'rgb(250, 240, 230)',
    '@media (prefers-color-scheme: dark)': 'rgb(30, 20, 10)',
  },
});
