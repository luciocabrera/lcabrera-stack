import type {
  ImagePosition,
  ImageSize,
} from '#ui/components/PositionedImage/PositionedImage.types';
import type { PositionedImageFrameProps } from '#ui/components/PositionedImage/PositionedImageFrame/PositionedImageFrame.types';

export type ImagePositionerFrameProps = Pick<
  PositionedImageFrameProps,
  'imageProps'
> & {
  readonly aspectRatio: number;
  readonly describedBy: string;
  readonly id?: string;
  readonly imageSize: ImageSize | undefined;
  readonly isDisabled: boolean;
  readonly isRound: boolean;
  readonly minSize: number;
  readonly onMove: (position: ImagePosition) => void;
  readonly value: ImagePosition;
};
