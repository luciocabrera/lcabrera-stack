import type { ImageFrameShape } from '../PositionedImage.types';

import { frameShapeStyles } from '../frameShape.stylex';

type GetFrameShapeStyleArgs = {
  readonly aspectRatio: number;
  readonly isRound: boolean;
  readonly shape: ImageFrameShape | undefined;
};

/** The corners of a frame. An arch turns its upper ones by half the frame's width, which is a larger part of a lower frame's height. */
export const getFrameShapeStyle = ({
  aspectRatio,
  isRound,
  shape = isRound ? 'round' : 'rectangle',
}: GetFrameShapeStyleArgs) => {
  switch (shape) {
    case 'arch': {
      return frameShapeStyles.arch(`50% ${aspectRatio * 50}%`);
    }
    case 'rectangle': {
      return;
    }
    case 'round': {
      return frameShapeStyles.round;
    }
  }
};
