import type { ComponentPropsWithRef } from 'react';

import type { ImageSize, PositionedImageProps } from '../PositionedImage.types';

export type PositionedImageFrameProps = Omit<
  PositionedImageProps,
  'onError' | 'src'
> & {
  readonly imageProps: LoadedImageProps;
  /** Left out until the image has loaded, and the image stays hidden. */
  readonly imageSize: ImageSize | undefined;
};

type LoadedImageProps = Pick<
  ComponentPropsWithRef<'img'>,
  'onError' | 'onLoad' | 'ref' | 'src'
>;
