import * as stylex from '@stylexjs/stylex';
import { use, useState } from 'react';

import {
  useGetColumnWidth,
  useGetNormalizedColumn,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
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
  place = 'between',
}: ResizeHandleProps<TData>) => {
  const translations = useTranslations();
  const { layout } = use(TablePresentationContext);
  const isStatic = layout === 'static';
  const column = useGetNormalizedColumn<TData>(columnKey);
  const storedWidth = useGetColumnWidth<TData>(columnKey);
  const { maxWidth } = column;
  const effectiveMinWidth = minWidth ?? resolveColumnMinWidth(column);
  const currentWidth = resolveColumnWidth({
    column: { ...column, minWidth: effectiveMinWidth },
    sizedWidth: storedWidth,
  });

  const {
    bounds,
    drawnWidth,
    isResizing,
    onDoubleClick,
    onFocus,
    onKeyDown,
    onMouseDown,
    width,
  } = useColumnResize<TData>({
    columnKey,
    currentWidth,
    isContentSized: isStatic,
    maxWidth,
    minWidth: effectiveMinWidth,
    shouldFitHeading: isStatic && column.minWidth === undefined,
  });

  const shownWidth = Math.round(storedWidth ?? drawnWidth ?? width);
  const [cornerOffset, setCornerOffset] = useState<string>();

  const handleMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    setCornerOffset(getComputedStyle(event.currentTarget).right);
    onMouseDown(event);
  };

  return (
    <button
      aria-label={translations.table.resizeColumn(columnLabel)}
      aria-orientation='vertical'
      aria-valuemax={bounds.maxWidth}
      aria-valuemin={Math.round(bounds.minWidth)}
      aria-valuenow={shownWidth}
      aria-valuetext={translations.common.pixels(shownWidth)}
      onDoubleClick={onDoubleClick}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onMouseDown={handleMouseDown}
      role='separator'
      tabIndex={isStatic ? 0 : -1}
      type='button'
      {...stylex.props(
        resizeHandleStyles.resizeHandle,
        place !== 'between' && resizeHandleStyles[place],
        isResizing && resizeHandleStyles.resizeHandleActive,
        isResizing &&
          place === 'corner' &&
          resizeHandleStyles.atPointer(cornerOffset),
      )}
    />
  );
};
