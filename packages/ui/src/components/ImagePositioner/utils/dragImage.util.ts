import type {
  ImagePosition,
  ImageSize,
} from '#ui/components/PositionedImage/PositionedImage.types';

import { getVisiblePart } from '#ui/components/PositionedImage/utils/getVisiblePart.util';

export type Point = {
  readonly x: number;
  readonly y: number;
};

type DragImageArgs = {
  readonly aspectRatio: number;
  readonly frame: FrameBox;
  readonly from: readonly Point[];
  readonly imageSize: ImageSize;
  readonly minSize: number;
  readonly position: ImagePosition;
  readonly to: readonly Point[];
};

type FrameBox = {
  readonly centerX: number;
  readonly centerY: number;
  readonly height: number;
  readonly width: number;
};

type GetGripArgs = {
  readonly frame: FrameBox;
  readonly points: readonly Point[];
};

const getGrip = ({ frame, points }: GetGripArgs) => {
  const [first] = points;

  if (first === undefined) return;

  const second = points[1] ?? first;

  return {
    spread: Math.hypot(second.x - first.x, second.y - first.y),
    x: ((first.x + second.x) / 2 - frame.centerX) / frame.width,
    y: ((first.y + second.y) / 2 - frame.centerY) / frame.height,
  };
};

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

  const scale = start.spread && end.spread ? start.spread / end.spread : 1;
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
