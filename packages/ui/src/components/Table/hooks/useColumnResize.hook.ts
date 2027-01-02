import { useState } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';

import { useSetColumnSizing } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { useResetColumnSizing } from '#ui/components/Table/contexts/TableConfig/columns/actions/useResetColumnSizing.hook';
import { resolveColumnWidthBounds } from '#ui/components/Table/utils';

import { useColumnDragSession } from './useColumnDragSession.hook';
import { useColumnWidthsMeasure } from './useColumnWidthsMeasure.hook';
import { keepHandleInView } from './utils/keepHandleInView.util';
import { resolveKeyboardResizeAction } from './utils/resolveKeyboardResizeAction.util';
import { resolveResizeMinWidth } from './utils/resolveResizeMinWidth.util';

type DrawnColumn = {
  readonly minWidth: number;
  readonly width: number | undefined;
};

type UseColumnResizeArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly currentWidth: number | undefined;
  readonly isContentSized?: boolean;
  readonly maxWidth?: number;
  readonly minWidth?: number;
  readonly shouldFitHeading?: boolean;
};

export const useColumnResize = <TData>({
  columnKey,
  currentWidth,
  isContentSized,
  maxWidth,
  minWidth,
  shouldFitHeading,
}: UseColumnResizeArgs<TData>) => {
  const setColumnSizing = useSetColumnSizing<TData>();
  const resetColumnSizing = useResetColumnSizing<TData>();
  const measureWidths = useColumnWidthsMeasure<TData>();
  const { isResizing, onMouseDown } = useColumnDragSession<TData>({
    columnKey,
    currentWidth,
    isContentSized,
    maxWidth,
    minWidth,
    shouldFitHeading,
  });

  const [drawn, setDrawn] = useState<DrawnColumn>();
  const declared = resolveColumnWidthBounds({ maxWidth, minWidth });
  const bounds = {
    ...declared,
    minWidth: drawn?.minWidth ?? declared.minWidth,
  };
  const width = currentWidth ?? bounds.minWidth;

  const readColumn = (handle: HTMLElement) => {
    if (isContentSized !== true) return { minWidth: declared.minWidth };

    const heldWidths = measureWidths(handle);
    const drawnWidth = heldWidths[columnKey];
    const readMinWidth = resolveResizeMinWidth({
      drawnWidth,
      handle,
      maxWidth: declared.maxWidth,
      minWidth: declared.minWidth,
      shouldFitHeading,
    });

    setDrawn({ minWidth: readMinWidth, width: drawnWidth });

    return { drawnWidth, heldWidths, minWidth: readMinWidth };
  };

  const reset = (handle: HTMLElement) => {
    if (isContentSized === true) {
      resetColumnSizing({
        columnKey,
        measureWidths: () => {
          readColumn(handle);

          return measureWidths(handle);
        },
      });

      return;
    }

    setColumnSizing({ columnKey, width: undefined });
  };

  const onDoubleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    reset(event.currentTarget);
  };

  const onFocus = (event: React.FocusEvent<HTMLElement>) => {
    readColumn(event.currentTarget);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const {
      drawnWidth = width,
      heldWidths,
      minWidth: readMinWidth,
    } = readColumn(event.currentTarget);
    const action = resolveKeyboardResizeAction({
      currentWidth: drawnWidth,
      isShiftPressed: event.shiftKey,
      key: event.key,
      maxWidth: declared.maxWidth,
      minWidth: readMinWidth,
    });

    if (action.type === 'ignore') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    if (isContentSized === true) keepHandleInView(event.currentTarget);

    if (action.type === 'reset') {
      reset(event.currentTarget);

      return;
    }

    setColumnSizing({ columnKey, heldWidths, width: action.width });
  };

  return {
    bounds,
    drawnWidth: drawn?.width,
    isResizing,
    onDoubleClick,
    onFocus,
    onKeyDown,
    onMouseDown,
    width,
  };
};
