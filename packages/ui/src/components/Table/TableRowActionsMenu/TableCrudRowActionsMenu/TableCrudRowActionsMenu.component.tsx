import { useFetcher, useLocation } from 'react-router';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCrudRowActionsMenuProps } from './TableCrudRowActionsMenu.types';

import {
  useGetTableDeleteActionPath,
  useGetTableTitleSingular,
} from '../../contexts/TableConfig/meta/selectors';
import { TableRowActionsContent } from '../TableRowActionsContent/TableRowActionsContent.component';
import { toCrudRowActions } from '../utils/toCrudRowActions.util';

export const TableCrudRowActionsMenu = ({
  crud,
  rowActions,
  rowId,
  ...rest
}: TableCrudRowActionsMenuProps) => {
  const { table } = useTranslations();
  const deleteActionPath = useGetTableDeleteActionPath();
  const fetcher = useFetcher();
  const { search } = useLocation();
  const record = useGetTableTitleSingular() ?? table.record;

  const handleDelete = () => {
    if (!deleteActionPath || !globalThis.confirm(table.deleteConfirm(record)))
      return;

    void fetcher.submit(
      { id: rowId, intent: 'delete' },
      { action: deleteActionPath, method: 'post' },
    );
  };

  return (
    <TableRowActionsContent
      {...rest}
      actions={toCrudRowActions({
        crud,
        onDelete: handleDelete,
        record,
        rowActions,
        rowId,
        search,
        translations: table,
      })}
      isAlwaysMenu={rowActions === undefined}
    />
  );
};
