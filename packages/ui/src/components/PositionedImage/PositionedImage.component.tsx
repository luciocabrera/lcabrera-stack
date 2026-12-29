import type { PositionedImageProps } from './PositionedImage.types';

import { useLoadedImage } from './hooks/useLoadedImage.hook';
import { PositionedImageFrame } from './PositionedImageFrame/PositionedImageFrame.component';

export const PositionedImage = ({
  onError,
  src,
  ...frameProps
}: PositionedImageProps) => {
  const { imageProps, imageSize } = useLoadedImage({
    src,
    ...(onError !== undefined && { onError }),
  });

  return (
    <PositionedImageFrame
      {...frameProps}
      imageProps={imageProps}
      imageSize={imageSize}
    />
  );
};
