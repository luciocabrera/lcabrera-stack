import { useEffect, useRef, useState } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';

import {
  useSetColumnSizingWithoutSync,
  useSyncColumnsSizing,
} from '#ui/components/Table/contexts/TableConfig/columns/actions';

import { resolveResizeStartWidth } from './utils/resolveResizeStartWidth.util';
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
  const endDragSessionRef = useRef<(() => void) | undefined>(undefined);

  const onMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();

    endDragSessionRef.current?.();

    endDragSessionRef.current = startColumnResizeSession<TData>({
      clientX: event.clientX,
      columnKey,
      currentWidth: resolveResizeStartWidth({
        currentWidth,
        handle: event.currentTarget,
        isContentSized,
      }),
      maxWidth,
      minWidth,
      onGestureEnd: () => setIsResizing(false),
      onSessionEnd: () => {
        endDragSessionRef.current = undefined;
      },
      setColumnWidth: setColumnSizingWithoutSync,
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
