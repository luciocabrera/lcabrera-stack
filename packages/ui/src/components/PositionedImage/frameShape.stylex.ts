import * as stylex from '@stylexjs/stylex';

export const frameShapeStyles = stylex.create({
  arch: (radius: string) => ({
    borderStartEndRadius: radius,
    borderStartStartRadius: radius,
  }),
  round: {
    borderRadius: '50%',
  },
});
