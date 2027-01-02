import * as stylex from '@stylexjs/stylex';

export const scrollRoomVars = stylex.defineVars({
  outerWidth: stylex.types.length('0px'),
});

export const scrollRoom = stylex.create({
  bothEdges: {
    scrollbarGutter: 'stable both-edges',
  },
  endEdge: {
    scrollbarGutter: 'stable',
  },
  measured: {
    [scrollRoomVars.outerWidth]: '100cqi',
  },
});
