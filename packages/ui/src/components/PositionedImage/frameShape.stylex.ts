import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  arch: (radius: string) => ({
    borderStartEndRadius: radius,
    borderStartStartRadius: radius,
  }),
  round: {
    borderRadius: '50%',
  },
});
