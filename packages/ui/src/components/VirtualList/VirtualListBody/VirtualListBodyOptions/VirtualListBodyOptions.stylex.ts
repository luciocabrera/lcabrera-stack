import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  activeOutsideWindow: (offsetY: number) => ({
    insetInline: 0,
    position: 'absolute',
    top: offsetY,
  }),
  virtualOffset: (offsetY: number) => ({
    transform: `translateY(${offsetY}px)`,
  }),
  virtualScrollArea: (height: number) => ({
    position: 'relative',
    height,
  }),
});
