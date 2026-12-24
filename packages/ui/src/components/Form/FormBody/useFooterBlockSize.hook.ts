import { useCallback, useState } from 'react';

export const useFooterBlockSize = () => {
  const [footer, setFooter] = useState<HTMLElement>();
  const [blockSize, setBlockSize] = useState(0);

  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;

    setFooter(element);
    setBlockSize(element.offsetHeight);

    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(([entry]) => {
            setBlockSize(
              entry?.borderBoxSize[0]?.blockSize ?? element.offsetHeight,
            );
          });
    observer?.observe(element);

    return () => {
      observer?.disconnect();
      setFooter(undefined);
      setBlockSize(0);
    };
  }, []);

  return { blockSize, footer, ref };
};
