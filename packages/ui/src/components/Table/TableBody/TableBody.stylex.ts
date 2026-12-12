import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  body: (height: number) => ({
    alignContent: 'start',
    display: 'grid',
    position: 'relative',
    height,
  }),
  bodyEmpty: {
    display: 'table-row-group',
    position: 'relative',
  },
});
