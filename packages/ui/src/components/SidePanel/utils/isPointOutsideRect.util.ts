type IsPointOutsideRectArgs = {
  readonly clientX: number;
  readonly clientY: number;
  readonly rect: Pick<DOMRectReadOnly, 'bottom' | 'left' | 'right' | 'top'>;
};

export const isPointOutsideRect = ({
  clientX,
  clientY,
  rect,
}: IsPointOutsideRectArgs) =>
  clientX < rect.left ||
  clientX > rect.right ||
  clientY < rect.top ||
  clientY > rect.bottom;
