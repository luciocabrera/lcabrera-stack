import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { hasSortSign } from '#ui/components/Table/utils/hasSortSign.util';
import { isHeaderSortable } from '#ui/components/Table/utils/isHeaderSortable.util';

import type { TableHeaderLabelProps } from './TableHeaderLabel.types';

import { tableHeaderCellStyles } from '../TableHeaderCell.stylex';
import { TableHeaderSignedLabel } from './TableHeaderSignedLabel/TableHeaderSignedLabel.component';

export const TableHeaderLabel = <TData,>({
  column,
  customStylex,
}: TableHeaderLabelProps<TData>) => {
  const { features } = use(TablePresentationContext);
  const hasSign = hasSortSign({
    column,
    features,
    isSorted: column.sortDirection !== undefined,
  });
  const isButton = features.columnMenu && isHeaderSortable(column);

  return hasSign || isButton ? (
    <TableHeaderSignedLabel<TData>
      column={column}
      hasSign={hasSign}
      isButton={isButton}
    />
  ) : (
    <span
      data-testid='table-header-label'
      {...stylex.props(tableHeaderCellStyles.content, customStylex)}
    >
      {column.label}
    </span>
  );
};
