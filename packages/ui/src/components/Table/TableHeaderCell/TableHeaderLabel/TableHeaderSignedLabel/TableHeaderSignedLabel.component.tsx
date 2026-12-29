import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { SORT_SIGN_SIZE } from '#ui/components/Table/utils/sortSign.constants';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { NotificationContext } from '#ui/contexts/NotificationContext/NotificationContext.context';

import type { TableHeaderSignedLabelProps } from './TableHeaderSignedLabel.types';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';
import { SORT_SIGN_ICONS } from '../TableHeaderLabel.constants';
import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';
import { TableHeaderSortButton } from '../TableHeaderSortButton/TableHeaderSortButton.component';
import { getSignedLabelStyles } from '../utils/getSignedLabelStyles.util';

export const TableHeaderSignedLabel = <TData,>({
  column,
}: TableHeaderSignedLabelProps<TData>) => {
  const { features, layout } = use(TablePresentationContext);
  const hasNotifications = use(NotificationContext) !== undefined;
  const { key, label, sortDirection } = column;
  const SortSignIcon = SORT_SIGN_ICONS[sortDirection ?? 'none'];
  const frameStylex = getSignedLabelStyles({ column, layout });
  const content = (
    <>
      <span
        data-testid='table-header-label'
        {...stylex.props(
          tableHeaderCellStyles.content,
          tableHeaderLabelStyles.text,
        )}
      >
        {label}
      </span>
      <SortSignIcon
        data-testid='table-header-sort-sign'
        size={SORT_SIGN_SIZE}
        {...stylex.props(tableHeaderLabelStyles.sign)}
      />
    </>
  );

  if (!features.columnMenu)
    return <span {...stylex.props(frameStylex)}>{content}</span>;

  const button = (
    <TableHeaderSortButton<TData>
      columnKey={key}
      customStylex={frameStylex}
      sortDirection={sortDirection}
    >
      {content}
    </TableHeaderSortButton>
  );

  return hasNotifications ? (
    button
  ) : (
    <NotificationProvider>{button}</NotificationProvider>
  );
};
