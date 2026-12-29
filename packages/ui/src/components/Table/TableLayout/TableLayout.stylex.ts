import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  container: {
    contain: 'layout style',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '100%',
  },
  contentHeight: {
    height: 'auto',
  },
});
