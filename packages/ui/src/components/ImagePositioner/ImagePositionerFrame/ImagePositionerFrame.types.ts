import type {
  ImageFrameShape,
  ImagePosition,
  ImageSize,
} from '#ui/components/PositionedImage/PositionedImage.types';
import type { PositionedImageFrameProps } from '#ui/components/PositionedImage/PositionedImageFrame/PositionedImageFrame.types';
import type { VisiblePart } from '#ui/components/PositionedImage/utils/getVisiblePart.util';

export type ImagePositionerFrameProps = Pick<
  PositionedImageFrameProps,
  'imageProps'
> & {
  readonly aspectRatio: number;
  readonly describedBy: string;
  readonly id: string | undefined;
  readonly imageSize: ImageSize | undefined;
  readonly isDisabled: boolean;
  readonly isRound: boolean;
  readonly minSize: number;
  readonly onMove: (position: ImagePosition) => void;
  /** What the frame shows. Left out until the image has loaded. */
  readonly part: undefined | VisiblePart;
  readonly shape: ImageFrameShape | undefined;
  readonly value: ImagePosition;
};
