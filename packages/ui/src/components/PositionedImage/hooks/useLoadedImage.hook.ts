import { useState } from 'react';

import type { ImageSize } from '../PositionedImage.types';

type LoadResult = {
  /** Left out when the image failed. */
  readonly imageSize?: ImageSize;
  readonly src: string;
};

type UseLoadedImageArgs = {
  readonly onError: (() => void) | undefined;
  readonly src: string;
};

/** The size of the image at `src` once it has loaded, and the props its `<img>` needs for that. */
export const useLoadedImage = ({ onError, src }: UseLoadedImageArgs) => {
  const [result, setResult] = useState<LoadResult>();
  const current = result?.src === src ? result : undefined;

  const handleError = () => {
    setResult({ src });
    onError?.();
  };
  const settle = (image: HTMLImageElement) => {
    if (image.naturalWidth === 0) {
      handleError();

      return;
    }

    setResult({
      imageSize: { height: image.naturalHeight, width: image.naturalWidth },
      src,
    });
  };

  return {
    hasFailed: current !== undefined && current.imageSize === undefined,
    imageProps: {
      onError: handleError,
      onLoad: (event: React.SyntheticEvent<HTMLImageElement>) => {
        settle(event.currentTarget);
      },
      // An image that settled before React attached its handlers fires no event.
      ref: (image: HTMLImageElement | null) => {
        if (current === undefined && image?.complete) settle(image);
      },
      src,
    },
    imageSize: current?.imageSize,
  };
};
