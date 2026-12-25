import * as stylex from '@stylexjs/stylex';

export const tableGroupKeyDrawnContentStyles = stylex.create({
  drawn: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  row: {
    alignItems: 'center',
    display: 'inline-flex',
    verticalAlign: 'middle',
    maxWidth: '100%',
  },
  wording: {
    flexShrink: 0,
    whiteSpace: 'pre',
  },
});
