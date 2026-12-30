import { useState } from 'react';

import { useResizeObserver } from '#ui/hooks';

import { useTableContainerRef } from '../contexts/TableWrapper';
import { readRootFontSize } from '../utils/readRootFontSize.service';

export const useTableWidthRem = () => {
  const containerRef = useTableContainerRef();
  const [widthRem, setWidthRem] = useState(Number.POSITIVE_INFINITY);

  useResizeObserver({
    getTarget: () => containerRef.current,
    onMeasure: ({ clientWidth }) => {
      setWidthRem(clientWidth / readRootFontSize());
    },
  });

  return widthRem;
};
