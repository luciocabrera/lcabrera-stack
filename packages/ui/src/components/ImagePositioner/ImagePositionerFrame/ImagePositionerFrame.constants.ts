const ARROW_STEP = 0.02;

export const ARROW_MOVES: ReadonlyMap<
  string,
  { readonly x: number; readonly y: number }
> = new Map([
  ['ArrowDown', { x: 0, y: ARROW_STEP }],
  ['ArrowLeft', { x: -ARROW_STEP, y: 0 }],
  ['ArrowRight', { x: ARROW_STEP, y: 0 }],
  ['ArrowUp', { x: 0, y: -ARROW_STEP }],
]);
