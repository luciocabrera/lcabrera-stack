import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  input: {
    textAlign: 'right',
  },
  /** Reserves the trailing room the adornment is absolutely positioned into. */
  inputWithAdornment: {
    paddingInlineEnd: '1.75rem',
  },
});
