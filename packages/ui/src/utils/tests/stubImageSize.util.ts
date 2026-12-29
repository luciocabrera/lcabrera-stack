import { vi } from 'vite-plus/test';

type StubImageSizeArgs = {
  readonly height: number;
  readonly isComplete?: boolean;
  readonly width: number;
};

export const stubImageSize = ({
  height,
  isComplete = false,
  width,
}: StubImageSizeArgs) => {
  const image = HTMLImageElement.prototype;

  vi.spyOn(image, 'complete', 'get').mockReturnValue(isComplete);
  vi.spyOn(image, 'naturalHeight', 'get').mockReturnValue(height);
  vi.spyOn(image, 'naturalWidth', 'get').mockReturnValue(width);
};
