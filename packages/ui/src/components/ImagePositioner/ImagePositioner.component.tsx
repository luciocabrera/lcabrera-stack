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
import { isSamePosition } from './utils/isSamePosition.util';
import { toImagePosition } from './utils/toImagePosition.util';

export const ImagePositioner = ({
  'aria-describedby': describedBy,
  aspectRatio = 1,
  customStylex,
  id,
  initialValue = CENTERED_POSITION,
  isDisabled = false,
  isRound = false,
  label,
  minSize = DEFAULT_MIN_SIZE,
  name,
  onChange,
  onError,
  previewWidths = [],
  shape,
  src,
  value,
}: ImagePositionerProps) => {
  const { imagePositioner } = useTranslations();
  const hintId = useId();
  const { hasFailed, imageProps, imageSize } = useLoadedImage({ onError, src });
  const isLocked = isDisabled || imageSize === undefined;
  const part =
    imageSize &&
    getVisiblePart({ aspectRatio, imageSize, minSize, position: value });
  const shown = part ?? value;

  const start =
    imageSize &&
    getVisiblePart({ aspectRatio, imageSize, minSize, position: initialValue });
  const isAtStart =
    !isLocked &&
    start !== undefined &&
    isSamePosition({ first: shown, second: start });

  const handleMove = (position: ImagePosition) => {
    if (imageSize === undefined) return;

    onChange(
      toImagePosition(
        getVisiblePart({ aspectRatio, imageSize, minSize, position }),
      ),
    );
  };

  const handleCenter = () => {
    if (!isAtStart) handleMove(initialValue);
  };

  return (
    <fieldset aria-label={label} {...stylex.props(styles.root, customStylex)}>
      <ImagePositionerFrame
        aspectRatio={aspectRatio}
        describedBy={describedBy ? `${hintId} ${describedBy}` : hintId}
        id={id}
        imageProps={imageProps}
        imageSize={imageSize}
        isDisabled={isLocked}
        isRound={isRound}
        minSize={minSize}
        onMove={handleMove}
        part={part}
        shape={shape}
        value={shown}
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
        isDisabled={isLocked}
        minSize={minSize}
        onSizeChange={(size) => {
          handleMove({ size, x: shown.x, y: shown.y });
        }}
        size={shown.size}
      />
      <Button
        aria-disabled={isAtStart || undefined}
        customStylex={[styles.button, isAtStart && styles.buttonAtStart]}
        isDisabled={isLocked}
        labelStylex={isAtStart && styles.buttonLabelAtStart}
        onClick={handleCenter}
        type='button'
        variant='outline'
      >
        {imagePositioner.center}
      </Button>
      {previewWidths[0] !== undefined && (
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
              shape={shape}
              value={shown}
            />
          ))}
        </div>
      )}
      {name !== undefined && (
        <input
          disabled={isDisabled}
          name={name}
          type='hidden'
          value={JSON.stringify(value)}
        />
      )}
    </fieldset>
  );
};
