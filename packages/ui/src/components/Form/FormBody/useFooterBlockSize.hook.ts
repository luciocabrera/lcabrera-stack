import type { RefObject } from 'react';

import { useLayoutEffect, useState } from 'react';

type UseFooterBlockSizeArgs = {
  readonly ref: RefObject<HTMLElement | null>;
};

export const useFooterBlockSize = ({ ref }: UseFooterBlockSizeArgs) => {
  const [blockSize, setBlockSize] = useState(0);

  useLayoutEffect(() => {
    const footer = ref.current;

    if (!footer) return;

    setBlockSize(footer.offsetHeight);

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => {
      setBlockSize(entry?.borderBoxSize[0]?.blockSize ?? footer.offsetHeight);
    });
    observer.observe(footer);

    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return blockSize;
};
