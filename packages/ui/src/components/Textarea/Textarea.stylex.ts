import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  textarea: {
    fieldSizing: 'content',
    resize: 'vertical',
    height: 'auto',
  },
  blockSize: (rows: number, maxRows: number, paddingBlock: string) => ({
    maxBlockSize: `calc(${maxRows}lh + 2 * ${paddingBlock} + 2px)`,
    minBlockSize: `calc(${rows}lh + 2 * ${paddingBlock} + 2px)`,
  }),
});
