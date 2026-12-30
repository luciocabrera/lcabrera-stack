import { useEffect, useRef, useState } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';

import {
  useSetColumnSizingWithoutSync,
  useSyncColumnsSizing,
} from '#ui/components/Table/contexts/TableConfig/columns/actions';

import { resolveColumnMinWidth } from '../utils/resolveColumnMinWidth.util';
import { useColumnWidthsMeasure } from './useColumnWidthsMeasure.hook';
import { resolveResizeMinWidth } from './utils/resolveResizeMinWidth.util';
import { startColumnResizeSession } from './utils/startColumnResizeSession.service';

type UseColumnDragSessionArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly currentWidth: number | undefined;
  readonly isContentSized?: boolean;
  readonly maxWidth?: number;
  readonly minWidth?: number;
  readonly shouldFitHeading?: boolean;
};

export const useColumnDragSession = <TData>({
  columnKey,
  currentWidth,
  isContentSized,
  maxWidth,
  minWidth,
  shouldFitHeading,
}: UseColumnDragSessionArgs<TData>) => {
  const [isResizing, setIsResizing] = useState(false);
  const setColumnSizingWithoutSync = useSetColumnSizingWithoutSync<TData>();
  const syncColumnsSizing = useSyncColumnsSizing();
  const measureWidths = useColumnWidthsMeasure<TData>();
  const endDragSessionRef = useRef<(() => void) | undefined>(undefined);

  const onMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();

    endDragSessionRef.current?.();

    const heldWidths =
      isContentSized === true ? measureWidths(event.currentTarget) : undefined;

    endDragSessionRef.current = startColumnResizeSession<TData>({
      clientX: event.clientX,
      columnKey,
      currentWidth: heldWidths?.[columnKey] ?? currentWidth,
      maxWidth,
      minWidth: resolveResizeMinWidth({
        drawnWidth: heldWidths?.[columnKey],
        handle: event.currentTarget,
        maxWidth,
        minWidth: resolveColumnMinWidth({ maxWidth, minWidth }),
        shouldFitHeading,
      }),
      onGestureEnd: () => setIsResizing(false),
      onSessionEnd: () => {
        endDragSessionRef.current = undefined;
      },
      setColumnWidth: (args) => {
        setColumnSizingWithoutSync({ ...args, heldWidths });
      },
      syncColumnWidth: syncColumnsSizing,
    });

    setIsResizing(true);
  };

  useEffect(() => {
    return () => {
      endDragSessionRef.current?.();
    };
  }, []);

  return { isResizing, onMouseDown };
};
