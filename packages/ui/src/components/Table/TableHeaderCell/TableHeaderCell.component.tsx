import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { hasTableCorner } from '#ui/components/Table/utils/hasTableCorner.util';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { resolveColumnMinWidth } from '#ui/components/Table/utils/resolveColumnMinWidth.util';
import { resolveColumnWidth } from '#ui/components/Table/utils/resolveColumnWidth.util';
import { withSortSignRoom } from '#ui/components/Table/utils/withSortSignRoom.util';
import {
  accessibility,
  skeleton,
} from '#ui/design-system/tokens/commons.stylex';

import type { TableHeaderCellProps } from './TableHeaderCell.types';

import {
  useGetColumnWidth,
  useGetNormalizedColumn,
  useGetPinnedColumnInfo,
} from '../contexts/TableConfig/columns/selectors';
import { tableHeaderCellStyles } from './TableHeaderCell.stylex';
import { TableHeaderCellControls } from './TableHeaderCellControls.component';
import { TableHeaderLabel } from './TableHeaderLabel';
import {
  getHeaderLayoutStyles,
  getPinnedStyle,
  getShadowStyle,
  resolveAriaSort,
} from './utils';

export const TableHeaderCell = <TData extends Record<string, unknown>>({
  columnKey,
  customStylex,
  hasSettings = false,
  isLoadingState = false,
  ...rest
}: TableHeaderCellProps<TData>) => {
  const column = useGetNormalizedColumn<TData>(columnKey);
  const width = useGetColumnWidth<TData>(columnKey);
  const pinInfo = useGetPinnedColumnInfo<TData>(columnKey);
  const { features, layout, viewSwitchKey } = use(TablePresentationContext);

  const { isHeaderHidden, label } = column;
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

  const hasCorner = hasTableCorner({ features, layout, viewSwitchKey });
  const isStaticFill = features.columnMenu && layout === 'static';
  const pinnedStylex = getPinnedStyle(pinInfo);
  const shadowStylex = getShadowStyle(pinInfo);
  const layoutStylex = getHeaderLayoutStyles({
    column: sizedColumn,
    layout,
    pinInfo,
    sizedWidth: width,
  });

  return (
    <th
      {...rest}
      aria-label={
        column.headerGroupLabel === undefined
          ? undefined
          : `${column.headerGroupLabel} ${label}`
      }
      aria-sort={resolveAriaSort({ isSortable, sortDirection })}
      data-pin-side={pinInfo?.side}
      role='columnheader'
      scope='col'
      {...stylex.props(
        tableHeaderCellStyles.base(effectiveMinWidth, currentWidth),
        pinnedStylex,
        shadowStylex,
        layoutStylex.cell,
        isStaticFill && tableHeaderCellStyles.staticFill,
        hasCorner && tableHeaderCellStyles.cornerRoom,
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
          <TableHeaderLabel<TData>
            column={column}
            customStylex={layoutStylex.label}
          />
          <TableHeaderCellControls<TData>
            columnKey={columnKey}
            columnLabel={label}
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
