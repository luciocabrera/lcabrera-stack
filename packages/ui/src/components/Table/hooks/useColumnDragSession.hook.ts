import { useEffect, useRef, useState } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';

import {
  useSetColumnSizingWithoutSync,
  useSyncColumnsSizing,
} from '#ui/components/Table/contexts/TableConfig/columns/actions';

import { useColumnWidthsMeasure } from './useColumnWidthsMeasure.hook';
import { startColumnResizeSession } from './utils/startColumnResizeSession.service';

type UseColumnDragSessionArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly currentWidth: number | undefined;
  readonly isContentSized?: boolean;
  readonly maxWidth?: number;
  readonly minWidth?: number;
};

export const useColumnDragSession = <TData>({
  columnKey,
  currentWidth,
  isContentSized,
  maxWidth,
  minWidth,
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
      minWidth,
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
