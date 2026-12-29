import type {
  ImagePosition,
  ImageSize,
} from '#ui/components/PositionedImage/PositionedImage.types';

import { getVisiblePart } from '#ui/components/PositionedImage/utils/getVisiblePart.util';

export type FrameBox = {
  readonly centerX: number;
  readonly centerY: number;
  readonly height: number;
  readonly width: number;
};

export type Point = {
  readonly x: number;
  readonly y: number;
};

type DragImageArgs = {
  readonly aspectRatio: number;
  readonly frame: FrameBox;
  /** Where the fingers were when the image had `position`. */
  readonly from: readonly Point[];
  readonly imageSize: ImageSize;
  readonly minSize: number;
  readonly position: ImagePosition;
  /** Where the same fingers are now. */
  readonly to: readonly Point[];
};

type GetGripArgs = {
  readonly frame: FrameBox;
  readonly points: readonly Point[];
};

/** The point between the fingers, from the centre of the frame in frames, and how far apart they are. */
const getGrip = ({ frame, points }: GetGripArgs) => {
  const [first, second = first] = points;

  if (first === undefined || second === undefined) return;

  return {
    spread: Math.hypot(second.x - first.x, second.y - first.y),
    x: ((first.x + second.x) / 2 - frame.centerX) / frame.width,
    y: ((first.y + second.y) / 2 - frame.centerY) / frame.height,
  };
};

/** Keeps the spot of the image that was under the fingers under them: one moves it, two also zoom. */
export const dragImage = ({
  aspectRatio,
  frame,
  from,
  imageSize,
  minSize,
  position,
  to,
}: DragImageArgs) => {
  const start = getGrip({ frame, points: from });
  const end = getGrip({ frame, points: to });
  const part = getVisiblePart({ aspectRatio, imageSize, minSize, position });

  if (start === undefined || end === undefined) return part;

  const scale =
    start.spread > 0 && end.spread > 0 ? start.spread / end.spread : 1;
  const zoomed = getVisiblePart({
    aspectRatio,
    imageSize,
    minSize,
    position: { ...part, size: part.size * scale },
  });

  return getVisiblePart({
    aspectRatio,
    imageSize,
    minSize,
    position: {
      size: zoomed.size,
      x: part.x + start.x * part.width - end.x * zoomed.width,
      y: part.y + start.y * part.height - end.y * zoomed.height,
    },
  });
};
