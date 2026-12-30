import * as stylex from '@stylexjs/stylex';

import type { PositionedImageFrameProps } from './PositionedImageFrame.types';

import { getFrameShapeStyle } from '../utils/getFrameShapeStyle.util';
import { getVisiblePart } from '../utils/getVisiblePart.util';
import { styles } from './PositionedImageFrame.stylex';

const toPercent = (fraction: number) => `${fraction * 100}%`;

export const PositionedImageFrame = ({
  alt,
  aspectRatio = 1,
  customStylex,
  imageProps,
  imageSize,
  isRound = false,
  shape,
  value,
}: PositionedImageFrameProps) => {
  const part =
    imageSize && getVisiblePart({ aspectRatio, imageSize, position: value });

  return (
    <span
      {...stylex.props(
        styles.frame(aspectRatio),
        getFrameShapeStyle({ aspectRatio, isRound, shape }),
        customStylex,
      )}
    >
      <img
        {...imageProps}
        alt={alt}
        draggable={false}
        {...stylex.props(
          styles.image,
          part &&
            styles.placed(
              toPercent(0.5 - part.x / part.width),
              toPercent(0.5 - part.y / part.height),
              toPercent(1 / part.width),
              toPercent(1 / part.height),
            ),
        )}
      />
    </span>
  );
};
