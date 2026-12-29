import type { ChangeEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { Text } from '#ui/components/Text';
import { useLocale } from '#ui/hooks/useLocale.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ImagePositionerZoomProps } from './ImagePositionerZoom.types';

import { styles } from './ImagePositionerZoom.stylex';

const ZOOM_STEP = 0.02;

export const ImagePositionerZoom = ({
  isDisabled,
  minSize,
  onSizeChange,
  size,
}: ImagePositionerZoomProps) => {
  const { imagePositioner } = useTranslations();
  const locale = useLocale();
  const id = useId();
  const zoom = 1 / size;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSizeChange(1 / event.target.valueAsNumber);
  };

  return (
    <div {...stylex.props(styles.row)}>
      <Text as='label' htmlFor={id} size='sm' weight='medium'>
        {imagePositioner.zoom}
      </Text>
      <input
        aria-valuetext={zoom.toLocaleString(locale, {
          maximumFractionDigits: 0,
          style: 'percent',
        })}
        disabled={isDisabled || minSize >= 1}
        id={id}
        max={1 / minSize}
        min={1}
        onChange={handleChange}
        step={ZOOM_STEP}
        type='range'
        value={zoom}
        {...stylex.props(styles.slider)}
      />
    </div>
  );
};
