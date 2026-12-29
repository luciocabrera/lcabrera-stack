import type { ChangeEvent, KeyboardEvent, PointerEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId, useRef } from 'react';

import { PositionedImageFrame } from '#ui/components/PositionedImage/PositionedImageFrame/PositionedImageFrame.component';
import { getVisiblePart } from '#ui/components/PositionedImage/utils/getVisiblePart.util';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ImagePositionerFrameProps } from './ImagePositionerFrame.types';

import { useImageDrag } from '../hooks/useImageDrag.hook';
import { fromSlide, toSlide } from '../utils/slide.util';
import { ARROW_MOVES } from './ImagePositionerFrame.constants';
import { styles } from './ImagePositionerFrame.stylex';

/** No role covers a move in two directions, so each direction is a slider of its own. */
export const ImagePositionerFrame = ({
  aspectRatio,
  describedBy,
  id,
  imageProps,
  imageSize,
  isDisabled,
  isRound,
  minSize,
  onMove,
  value,
}: ImagePositionerFrameProps) => {
  const { imagePositioner } = useTranslations();
  const generatedId = useId();
  const sliderId = id ?? generatedId;
  const sliderRef = useRef<HTMLInputElement>(null);
  const movableSize = isDisabled ? undefined : imageSize;
  const { onPointerDown, ...dragProps } = useImageDrag({
    aspectRatio,
    imageSize: movableSize,
    minSize,
    onMove,
    position: value,
  });
  const part =
    imageSize &&
    getVisiblePart({ aspectRatio, imageSize, minSize, position: value });

  const left = part ? toSlide({ center: part.x, extent: part.width }) : 50;
  const top = part ? toSlide({ center: part.y, extent: part.height }) : 50;
  // An arrow key can move the other direction than the slider it is pressed on,
  // so each slider reads out both.
  const place = imagePositioner.position({ left, top });

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    onPointerDown(event);
    sliderRef.current?.focus({ preventScroll: true });
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    const move = ARROW_MOVES.get(event.key);

    if (part === undefined || move === undefined) return;

    event.preventDefault();
    onMove({
      size: part.size,
      x: part.x - move.x * part.width,
      y: part.y - move.y * part.height,
    });
  };
  const handleHorizontal = (event: ChangeEvent<HTMLInputElement>) => {
    if (part === undefined) return;

    const slide = event.target.valueAsNumber;

    onMove({ ...part, x: fromSlide({ extent: part.width, slide }) });
  };
  const handleVertical = (event: ChangeEvent<HTMLInputElement>) => {
    if (part === undefined) return;

    const slide = event.target.valueAsNumber;

    onMove({ ...part, y: fromSlide({ extent: part.height, slide }) });
  };

  return (
    <div {...stylex.props(styles.frame, isRound && styles.round)}>
      <label
        {...dragProps}
        htmlFor={sliderId}
        onMouseDown={(event) => {
          // The press would take the focus back from the slider.
          event.preventDefault();
        }}
        onPointerDown={handlePointerDown}
        {...stylex.props(
          styles.handle,
          movableSize === undefined && styles.disabled,
        )}
      >
        <PositionedImageFrame
          alt=''
          aspectRatio={aspectRatio}
          customStylex={styles.image}
          imageProps={imageProps}
          imageSize={imageSize}
          isRound={isRound}
          value={part ?? value}
        />
      </label>
      <input
        aria-describedby={describedBy}
        aria-label={imagePositioner.horizontal}
        aria-valuetext={place}
        disabled={movableSize === undefined}
        id={sliderId}
        onChange={handleHorizontal}
        onKeyDown={handleKeyDown}
        ref={sliderRef}
        type='range'
        value={left}
        {...stylex.props(accessibility.visuallyHidden)}
      />
      <input
        aria-describedby={describedBy}
        aria-label={imagePositioner.vertical}
        aria-valuetext={place}
        disabled={movableSize === undefined}
        onChange={handleVertical}
        onKeyDown={handleKeyDown}
        // The arrow keys already move both ways from the first one. A screen
        // reader still finds this one, to move the image without them.
        tabIndex={-1}
        type='range'
        value={top}
        {...stylex.props(accessibility.visuallyHidden)}
      />
    </div>
  );
};
