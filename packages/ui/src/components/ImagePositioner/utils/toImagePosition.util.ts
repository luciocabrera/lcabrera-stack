import type { ImagePosition } from '#ui/components/PositionedImage';

const round = (value: number) => Math.round(value * 10_000) / 10_000;

export const toImagePosition = ({
  size,
  x,
  y,
}: ImagePosition): ImagePosition => ({
  size: round(size),
  x: round(x),
  y: round(y),
});
