import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import type { ImagePosition } from '#ui/components/PositionedImage';

import { Button } from '#ui/components/Button';
import { useLoadedImage } from '#ui/components/PositionedImage/hooks/useLoadedImage.hook';
import { PositionedImageFrame } from '#ui/components/PositionedImage/PositionedImageFrame/PositionedImageFrame.component';
import { getVisiblePart } from '#ui/components/PositionedImage/utils/getVisiblePart.util';
import { Text } from '#ui/components/Text';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ImagePositionerProps } from './ImagePositioner.types';

import {
  CENTERED_POSITION,
  DEFAULT_MIN_SIZE,
} from './ImagePositioner.constants';
import { styles } from './ImagePositioner.stylex';
import { ImagePositionerFrame } from './ImagePositionerFrame/ImagePositionerFrame.component';
import { ImagePositionerZoom } from './ImagePositionerZoom/ImagePositionerZoom.component';
import { toImagePosition } from './utils/toImagePosition.util';

export const ImagePositioner = ({
  'aria-describedby': describedBy,
  aspectRatio = 1,
  customStylex,
  disabled = false,
  id,
  initialValue = CENTERED_POSITION,
  isRound = false,
  label,
  minSize = DEFAULT_MIN_SIZE,
  name,
  onChange,
  onError,
  previewWidths = [],
  src,
  value,
}: ImagePositionerProps) => {
  const { imagePositioner } = useTranslations();
  const hintId = useId();
  const { hasFailed, imageProps, imageSize } = useLoadedImage({
    src,
    ...(onError !== undefined && { onError }),
  });
  const isDisabled = disabled || imageSize === undefined;
  const shown = imageSize
    ? getVisiblePart({ aspectRatio, imageSize, minSize, position: value })
    : value;

  const handleMove = (position: ImagePosition) => {
    if (imageSize === undefined) return;

    onChange(
      toImagePosition(
        getVisiblePart({ aspectRatio, imageSize, minSize, position }),
      ),
    );
  };

  return (
    <fieldset aria-label={label} {...stylex.props(styles.root, customStylex)}>
      <ImagePositionerFrame
        aspectRatio={aspectRatio}
        describedBy={describedBy ? `${hintId} ${describedBy}` : hintId}
        imageProps={imageProps}
        imageSize={imageSize}
        isDisabled={isDisabled}
        isRound={isRound}
        minSize={minSize}
        onMove={handleMove}
        value={shown}
        {...(id !== undefined && { id })}
      />
      <Text
        aria-live='polite'
        as='span'
        id={hintId}
        size='sm'
        tone={hasFailed ? 'error' : 'secondary'}
      >
        {hasFailed ? imagePositioner.failed : imagePositioner.hint}
      </Text>
      <ImagePositionerZoom
        isDisabled={isDisabled}
        minSize={minSize}
        onSizeChange={(size) => {
          handleMove({ size, x: shown.x, y: shown.y });
        }}
        size={shown.size}
      />
      <Button
        customStylex={styles.button}
        isDisabled={isDisabled}
        onClick={() => {
          handleMove(initialValue);
        }}
        type='button'
        variant='secondary'
      >
        {imagePositioner.center}
      </Button>
      {previewWidths.length > 0 && (
        <div
          aria-label={imagePositioner.previews}
          role='img'
          {...stylex.props(styles.previews)}
        >
          {previewWidths.map((width) => (
            <PositionedImageFrame
              alt=''
              aspectRatio={aspectRatio}
              customStylex={styles.preview(width)}
              imageProps={{ src }}
              imageSize={imageSize}
              isRound={isRound}
              key={width}
              value={shown}
            />
          ))}
        </div>
      )}
      {name !== undefined && (
        <input
          disabled={disabled}
          name={name}
          type='hidden'
          value={JSON.stringify(value)}
        />
      )}
    </fieldset>
  );
};
