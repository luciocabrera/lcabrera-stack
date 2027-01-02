import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  button: {
    padding: 0,
    flex: '1',
    height: 'auto',
    minHeight: 0,
    minWidth: 0,
  },
  buttonAtEdge: {
    cursor: 'default',
    opacity: 0.35,
  },
});
