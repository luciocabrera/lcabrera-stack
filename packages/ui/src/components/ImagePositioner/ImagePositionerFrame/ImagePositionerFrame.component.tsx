import type { ChangeEvent, KeyboardEvent, PointerEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { PositionedImageFrame } from '#ui/components/PositionedImage/PositionedImageFrame/PositionedImageFrame.component';
import { getFrameShapeStyle } from '#ui/components/PositionedImage/utils/getFrameShapeStyle.util';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ImagePositionerFrameProps } from './ImagePositionerFrame.types';

import { useImageDrag } from '../hooks/useImageDrag.hook';
import { useSliderFocus } from '../hooks/useSliderFocus.hook';
import { fromSlide, toSlide } from '../utils/slide.util';
import { ARROW_MOVES } from './ImagePositionerFrame.constants';
import { styles } from './ImagePositionerFrame.stylex';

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
  part,
  shape,
  value,
}: ImagePositionerFrameProps) => {
  const { imagePositioner } = useTranslations();
  const generatedId = useId();
  const sliderId = id ?? generatedId;
  const { focusSlider, sliderRef } = useSliderFocus();
  const { onPointerUp, ...dragProps } = useImageDrag({
    aspectRatio,
    imageSize: isDisabled ? undefined : imageSize,
    minSize,
    onMove,
    position: value,
  });
  const left = part ? toSlide({ center: part.x, extent: part.width }) : 50;
  const top = part ? toSlide({ center: part.y, extent: part.height }) : 50;
  const place = imagePositioner.position({ left, top });

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    onPointerUp(event);
    focusSlider();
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
    <div
      {...stylex.props(
        styles.frame,
        getFrameShapeStyle({ aspectRatio, isRound, shape }),
      )}
    >
      <label
        {...dragProps}
        htmlFor={sliderId}
        onPointerUp={handlePointerUp}
        {...stylex.props(styles.handle, isDisabled && styles.disabled)}
      >
        <PositionedImageFrame
          alt=''
          aspectRatio={aspectRatio}
          customStylex={styles.image}
          imageProps={imageProps}
          imageSize={imageSize}
          isRound={isRound}
          shape={shape}
          value={value}
        />
      </label>
      <input
        aria-describedby={describedBy}
        aria-label={imagePositioner.horizontal}
        aria-valuetext={place}
        disabled={isDisabled}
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
        disabled={isDisabled}
        onChange={handleVertical}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
        type='range'
        value={top}
        {...stylex.props(accessibility.visuallyHidden)}
      />
    </div>
  );
};
