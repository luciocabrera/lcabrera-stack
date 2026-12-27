import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { getReadableTextColor } from '#ui/utils/contrast/getReadableTextColor.util';

import type { AvatarProps } from './Avatar.types';

import { sizeStyles, styles } from './Avatar.stylex';
import { getInitials } from './utils/getInitials.util';

export const Avatar = ({
  color,
  customStylex,
  isDecorative = false,
  name,
  size = 'md',
  sizes,
  src,
  srcSet,
}: AvatarProps) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  const textColor = getReadableTextColor(color);
  const picture = failedSrc === src ? undefined : src;

  const handleError = () => {
    setFailedSrc(src);
  };
  const dropIfFailed = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) handleError();
  };

  return (
    <span
      {...(isDecorative
        ? { 'aria-hidden': true }
        : { 'aria-label': name, role: 'img' })}
      {...stylex.props(
        styles.avatar,
        sizeStyles[size],
        color !== undefined && styles.ring(color),
        color !== undefined &&
          textColor !== undefined &&
          styles.ground(color, textColor),
        customStylex,
      )}
    >
      {getInitials(name)}
      {Boolean(picture) && (
        <img
          alt=''
          key={picture}
          onError={handleError}
          ref={dropIfFailed}
          sizes={sizes}
          src={picture}
          srcSet={srcSet}
          {...stylex.props(styles.picture)}
        />
      )}
    </span>
  );
};
