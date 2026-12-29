/** How far an arrow key moves the image, as a fraction of the frame. */
export const ARROW_STEP = 0.02;

/** Where each arrow key moves the image on the screen. */
export const ARROW_MOVES: ReadonlyMap<
  string,
  { readonly x: number; readonly y: number }
> = new Map([
  ['ArrowDown', { x: 0, y: ARROW_STEP }],
  ['ArrowLeft', { x: -ARROW_STEP, y: 0 }],
  ['ArrowRight', { x: ARROW_STEP, y: 0 }],
  ['ArrowUp', { x: 0, y: -ARROW_STEP }],
]);
