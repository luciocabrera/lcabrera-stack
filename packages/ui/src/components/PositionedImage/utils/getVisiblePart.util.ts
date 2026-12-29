import type { ImagePosition, ImageSize } from '../PositionedImage.types';

export type VisiblePart = ImagePosition & ImageSize;

type ClampArgs = {
  readonly max: number;
  readonly min: number;
  readonly value: number;
};

type ClampCenterArgs = {
  readonly center: number;
  readonly extent: number;
};

type GetVisiblePartArgs = {
  readonly aspectRatio: number;
  readonly imageSize: ImageSize;
  readonly minSize?: number;
  readonly position: ImagePosition;
};

/** Keeps the drawing finite for a value without a usable size. */
const SMALLEST_SIZE = 0.01;

const clamp = ({ max, min, value }: ClampArgs) =>
  Math.min(Math.max(value, min), max);

const clampCenter = ({ center, extent }: ClampCenterArgs) =>
  clamp({ max: 1 - extent / 2, min: extent / 2, value: center });

/** The position moved inside the image, with the part's width and height as fractions of the image's. */
export const getVisiblePart = ({
  aspectRatio,
  imageSize,
  minSize = SMALLEST_SIZE,
  position,
}: GetVisiblePartArgs): VisiblePart => {
  const imageRatio = imageSize.width / imageSize.height;
  const size = clamp({
    max: 1,
    min: Math.min(minSize, 1),
    value: position.size,
  });
  const width = Math.min(1, aspectRatio / imageRatio) * size;
  const height = Math.min(1, imageRatio / aspectRatio) * size;

  return {
    height,
    size,
    width,
    x: clampCenter({ center: position.x, extent: width }),
    y: clampCenter({ center: position.y, extent: height }),
  };
};
