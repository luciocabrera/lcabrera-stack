import * as stylex from '@stylexjs/stylex';

import {
  useGetColumnWidth,
  useGetNormalizedColumn,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useColumnResize } from '#ui/components/Table/hooks';
import { resolveColumnMinWidth } from '#ui/components/Table/utils/resolveColumnMinWidth.util';
import { resolveColumnWidth } from '#ui/components/Table/utils/resolveColumnWidth.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ResizeHandleProps } from './ResizeHandle.types';

import { resizeHandleStyles } from './ResizeHandle.stylex';

export const ResizeHandle = <TData,>({
  columnKey,
  columnLabel,
  minWidth,
}: ResizeHandleProps<TData>) => {
  const translations = useTranslations();
  const column = useGetNormalizedColumn<TData>(columnKey);
  const storedWidth = useGetColumnWidth<TData>(columnKey);
  const { maxWidth } = column;
  const effectiveMinWidth = minWidth ?? resolveColumnMinWidth(column);
  const currentWidth = resolveColumnWidth({
    column: { ...column, minWidth: effectiveMinWidth },
    sizedWidth: storedWidth,
  });

  const { bounds, isResizing, onDoubleClick, onKeyDown, onMouseDown, width } =
    useColumnResize<TData>({
      columnKey,
      currentWidth,
      maxWidth,
      minWidth: effectiveMinWidth,
    });

  return (
    <div
      aria-label={translations.table.resizeColumn(columnLabel)}
      aria-orientation='vertical'
      aria-valuemax={bounds.maxWidth}
      aria-valuemin={bounds.minWidth}
      aria-valuenow={width}
      aria-valuetext={translations.common.pixels(width)}
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
      onMouseDown={onMouseDown}
      role='separator'
      tabIndex={-1}
      {...stylex.props(
        resizeHandleStyles.resizeHandle,
        isResizing && resizeHandleStyles.resizeHandleActive,
      )}
    />
  );
};
