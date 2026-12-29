import { useEffect } from 'react';

type UseResizeObserverArgs = {
  readonly box?: ResizeObserverBoxOptions;
  readonly getTarget: () => HTMLElement | null | undefined;
  readonly onMeasure: (target: HTMLElement) => void;
};

export const useResizeObserver = ({
  box = 'content-box',
  getTarget,
  onMeasure,
}: UseResizeObserverArgs) => {
  useEffect(() => {
    const target = getTarget();

    if (!target) return;

    const measure = () => {
      onMeasure(target);
    };

    let isMeasureCancelled = false;
    queueMicrotask(() => {
      if (!isMeasureCancelled) measure();
    });

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        isMeasureCancelled = true;
      };
    }

    const observer = new ResizeObserver(measure);
    observer.observe(target, { box });

    return () => {
      isMeasureCancelled = true;
      observer.disconnect();
    };
  }, [box, getTarget, onMeasure]);
};
