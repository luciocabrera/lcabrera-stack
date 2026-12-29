import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { hasSortSign } from '#ui/components/Table/utils/hasSortSign.util';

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
    hasColumnMenu: features.columnMenu,
    isSorted: column.sortDirection !== undefined,
  });

  return hasSign ? (
    <TableHeaderSignedLabel<TData> column={column} />
  ) : (
    <span
      data-testid='table-header-label'
      {...stylex.props(tableHeaderCellStyles.content, customStylex)}
    >
      {column.label}
    </span>
  );
};
