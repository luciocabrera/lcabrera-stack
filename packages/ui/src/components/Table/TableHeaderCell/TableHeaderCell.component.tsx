import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { resolveColumnMinWidth } from '#ui/components/Table/utils/resolveColumnMinWidth.util';
import { resolveColumnWidth } from '#ui/components/Table/utils/resolveColumnWidth.util';
import { withSortSignRoom } from '#ui/components/Table/utils/withSortSignRoom.util';
import {
  accessibility,
  skeleton,
} from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableHeaderCellProps } from './TableHeaderCell.types';

import {
  useGetColumnWidth,
  useGetNormalizedColumn,
  useGetPinnedColumnInfo,
} from '../contexts/TableConfig/columns/selectors';
import { useGetHeldTableWidth } from '../contexts/TableConfig/columns/selectors/useGetHeldTableWidth.hook';
import { useGetTableLocale } from '../contexts/TableConfig/meta/selectors';
import { tableHeaderCellStyles } from './TableHeaderCell.stylex';
import { TableHeaderCellControls } from './TableHeaderCellControls.component';
import { TableHeaderLabel } from './TableHeaderLabel';
import {
  getHeaderLayoutStyles,
  getPinnedStyle,
  getShadowStyle,
  resolveAriaSort,
} from './utils';
import { resolveHandlePlace } from './utils/resolveHandlePlace.util';
import { resolveHeaderNames } from './utils/resolveHeaderNames.util';

export const TableHeaderCell = <TData extends Record<string, unknown>>({
  columnKey,
  customStylex,
  hasColumnHeading,
  hasCornerRoom,
  hasSettings = false,
  isLastColumn = false,
  isLoadingState = false,
  ...rest
}: TableHeaderCellProps<TData>) => {
  const normalized = useGetNormalizedColumn<TData>(columnKey);
  const column = hasCornerRoom
    ? { ...normalized, shouldFitLabel: true }
    : normalized;
  const width = useGetColumnWidth<TData>(columnKey);
  const pinInfo = useGetPinnedColumnInfo<TData>(columnKey);
  const { features, layout } = use(TablePresentationContext);
  const heldTableWidth = useGetHeldTableWidth({
    isEnabled: Boolean(hasCornerRoom && features.resize),
  });

  const { isHeaderHidden } = column;
  const locale = useGetTableLocale();
  const translations = useTranslations();
  const { ariaLabel, controlsLabel, label } = resolveHeaderNames({
    column,
    hasColumnHeading,
    locale,
    translations,
  });
  const sortDirection = column.sortDirection;
  const sizedColumn = withSortSignRoom({
    column,
    features,
    isSorted: sortDirection !== undefined,
  });
  const effectiveMinWidth = resolveColumnMinWidth(sizedColumn);
  const currentWidth = resolveColumnWidth({
    column: sizedColumn,
    sizedWidth: width,
  });
  const { isResizable, isSortable, isStatic } =
    resolveColumnCapabilities(column);

  const isStaticFill = features.columnMenu && layout === 'static';
  const pinnedStylex = getPinnedStyle(pinInfo);
  const shadowStylex = getShadowStyle(pinInfo);
  const cellLayoutStylex = getHeaderLayoutStyles({
    column: sizedColumn,
    layout,
    pinInfo,
    sizedWidth: width,
  });

  return (
    <th
      {...rest}
      aria-label={ariaLabel}
      aria-sort={resolveAriaSort({ isSortable, sortDirection })}
      data-pin-side={pinInfo?.side}
      role='columnheader'
      scope='col'
      {...stylex.props(
        tableHeaderCellStyles.base(effectiveMinWidth, currentWidth),
        pinnedStylex,
        shadowStylex,
        cellLayoutStylex,
        isStaticFill && tableHeaderCellStyles.staticFill,
        heldTableWidth !== undefined &&
          tableHeaderCellStyles.cornerFree(heldTableWidth),
        hasCornerRoom && tableHeaderCellStyles.cornerRoom,
        hasCornerRoom &&
          features.resize &&
          isResizable &&
          tableHeaderCellStyles.cornerHandleRoom,
        customStylex,
      )}
    >
      {Boolean(isLoadingState) && (
        <div {...stylex.props(skeleton.loadingOverlay)}>
          <div {...stylex.props(skeleton.shimmerWave)} />
        </div>
      )}
      {isHeaderHidden ? (
        <span {...stylex.props(accessibility.visuallyHidden)}>{label}</span>
      ) : (
        <div
          {...stylex.props(
            tableHeaderCellStyles.row,
            features.columnMenu && tableHeaderCellStyles.fillRow,
            isStaticFill && tableHeaderCellStyles.staticFillRow,
          )}
        >
          <TableHeaderLabel<TData> column={{ ...column, label }} />
          <TableHeaderCellControls<TData>
            columnKey={columnKey}
            columnLabel={controlsLabel}
            handlePlace={resolveHandlePlace({
              hasCornerRoom,
              isLastColumn,
              layout,
            })}
            hasSettings={hasSettings}
            isResizable={Boolean(isResizable)}
            isSortable={isSortable}
            isStatic={isStatic}
            minWidth={effectiveMinWidth}
            pinSide={pinInfo?.side}
            sortDirection={sortDirection}
          />
        </div>
      )}
    </th>
  );
};
