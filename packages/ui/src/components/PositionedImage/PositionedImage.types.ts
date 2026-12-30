import type { StyleXStyles } from '@stylexjs/stylex';

export type ImageFrameShape = 'arch' | 'rectangle' | 'round';

export type ImagePosition = {
  /** The share of the largest part with the frame's proportions that fits in the image: 1 shows all of that part, 0.5 is a zoom of 2. */
  readonly size: number;
  /** The centre of the part, from 0 at the left edge of the image to 1 at the right. */
  readonly x: number;
  /** The centre of the part, from 0 at the top edge of the image to 1 at the bottom. */
  readonly y: number;
};

export type ImageSize = {
  readonly height: number;
  readonly width: number;
};

export type PositionedImageProps = {
  /** Describes the image. An empty text hides it from assistive technology. */
  readonly alt: string;
  /** The frame's width divided by its height. Defaults to 1. */
  readonly aspectRatio?: number;
  /** Applied last to the frame, which fills the width it gets. */
  readonly customStylex?: StyleXStyles;
  /** Draws the frame as a circle, or as an ellipse when it is not square. */
  readonly isRound?: boolean;
  /** The image did not load. */
  readonly onError?: () => void;
  /** The frame's outline: `'arch'` rounds the two upper corners by half the frame's width. Unset is `'rectangle'`, or `'round'` with `isRound`, which it wins over. */
  readonly shape?: ImageFrameShape;
  readonly src: string;
  readonly value: ImagePosition;
};
