import * as stylex from '@stylexjs/stylex';

export const unmeasuredPanelStyles = stylex.create({
  frame: {
    flexBasis: '20rem',
    height: '100%',
  },
  wrapper: {
    overflow: 'hidden',
    flexWrap: 'wrap',
  },
});
