import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { useGetColumnSortPlace } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { NotificationContext } from '#ui/contexts/NotificationContext/NotificationContext.context';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableHeaderSignedLabelProps } from './TableHeaderSignedLabel.types';

import { tableHeaderCellStyles } from '../../TableHeaderCell.stylex';
import { tableHeaderLabelStyles } from '../TableHeaderLabel.stylex';
import { TableHeaderSortButton } from '../TableHeaderSortButton/TableHeaderSortButton.component';
import { TableHeaderSortSign } from '../TableHeaderSortSign/TableHeaderSortSign.component';
import { getSignedLabelStyles } from '../utils/getSignedLabelStyles.util';

export const TableHeaderSignedLabel = <TData,>({
  column,
  hasSign,
  isButton,
}: TableHeaderSignedLabelProps<TData>) => {
  const { layout } = use(TablePresentationContext);
  const translations = useTranslations();
  const hasNotifications = use(NotificationContext) !== undefined;
  const { key, label, sortDirection } = column;
  const sortPlace = useGetColumnSortPlace<TData>(key);
  const description =
    hasSign && sortPlace ? translations.table.sortPlace(sortPlace) : undefined;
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
      {Boolean(hasSign) && (
        <TableHeaderSortSign
          place={sortPlace?.place}
          sortDirection={sortDirection}
        />
      )}
    </>
  );

  if (!isButton)
    return (
      <span {...stylex.props(frameStylex)}>
        {content}
        {description !== undefined && (
          <span {...stylex.props(accessibility.visuallyHidden)}>
            {description}
          </span>
        )}
      </span>
    );

  const button = (
    <TableHeaderSortButton<TData>
      columnKey={key}
      customStylex={frameStylex}
      description={description}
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
