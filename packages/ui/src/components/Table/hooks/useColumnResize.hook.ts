import type { DataKey } from '#ui/components/Table/Table.types';

import { useSetColumnSizing } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { useResetColumnSizing } from '#ui/components/Table/contexts/TableConfig/columns/actions/useResetColumnSizing.hook';
import { resolveColumnWidthBounds } from '#ui/components/Table/utils';

import { useColumnDragSession } from './useColumnDragSession.hook';
import { useColumnWidthsMeasure } from './useColumnWidthsMeasure.hook';
import { resolveKeyboardResizeAction } from './utils/resolveKeyboardResizeAction.util';
import { resolveResizeMinWidth } from './utils/resolveResizeMinWidth.util';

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

  const bounds = resolveColumnWidthBounds({ maxWidth, minWidth });
  const width = currentWidth ?? bounds.minWidth;

  const reset = (handle: HTMLElement) => {
    if (isContentSized === true) {
      resetColumnSizing({
        columnKey,
        measureWidths: () => measureWidths(handle),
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

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const heldWidths =
      isContentSized === true ? measureWidths(event.currentTarget) : undefined;
    const action = resolveKeyboardResizeAction({
      currentWidth: heldWidths?.[columnKey] ?? width,
      isShiftPressed: event.shiftKey,
      key: event.key,
      maxWidth: bounds.maxWidth,
      minWidth: resolveResizeMinWidth({
        drawnWidth: heldWidths?.[columnKey],
        handle: event.currentTarget,
        maxWidth: bounds.maxWidth,
        minWidth: bounds.minWidth,
        shouldFitHeading,
      }),
    });

    if (action.type === 'ignore') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (action.type === 'reset') {
      reset(event.currentTarget);

      return;
    }

    setColumnSizing({ columnKey, heldWidths, width: action.width });
  };

  return { bounds, isResizing, onDoubleClick, onKeyDown, onMouseDown, width };
};
