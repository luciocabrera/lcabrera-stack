import type { ImagePosition } from '#ui/components/PositionedImage';

import { toImagePosition } from './toImagePosition.util';

type IsSamePositionArgs = {
  readonly first: ImagePosition;
  readonly second: ImagePosition;
};

export const isSamePosition = ({ first, second }: IsSamePositionArgs) => {
  const a = toImagePosition(first);
  const b = toImagePosition(second);

  return a.size === b.size && a.x === b.x && a.y === b.y;
};
