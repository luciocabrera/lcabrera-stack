import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  count: {
    columnGap: '0.5rem',
    display: 'flex',
  },
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '32rem',
  },
  save: {
    flexShrink: 0,
    width: 'auto',
  },
});
