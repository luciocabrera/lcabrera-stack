import { useFetcher } from 'react-router';

import { TableActionsPopover } from '#ui/components/Table/TableActionsPopover';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCrudRowActionsMenuProps } from './TableCrudRowActionsMenu.types';

import {
  useGetTableDeleteActionPath,
  useGetTableTitleSingular,
} from '../../contexts/TableConfig/meta/selectors';
import { TableActionMenu } from '../TableActionMenu';

export const TableCrudRowActionsMenu = ({
  crud,
  customActions,
  isLoadingState,
  rowId,
}: TableCrudRowActionsMenuProps) => {
  const translations = useTranslations();
  const deleteActionPath = useGetTableDeleteActionPath();
  const fetcher = useFetcher();
  const resolvedTitleSingular =
    useGetTableTitleSingular() ?? translations.table.record;

  return (
    <TableActionsPopover
      ariaLabel={translations.table.rowActions}
      isDisabled={isLoadingState}
      label={translations.table.rowActions}
    >
      {({ closeMenu }) => {
        const handleDelete = () => {
          if (!deleteActionPath) return;

          const shouldDelete = globalThis.confirm(
            translations.table.deleteConfirm(resolvedTitleSingular),
          );

          if (!shouldDelete) return;

          void fetcher.submit(
            {
              id: String(rowId),
              intent: 'delete',
            },
            {
              action: deleteActionPath,
              method: 'post',
            },
          );

          closeMenu();
        };

        return (
          <TableActionMenu
            crud={crud}
            customActions={customActions}
            onDelete={handleDelete}
            resolvedTitleSingular={resolvedTitleSingular}
            rowId={rowId}
          />
        );
      }}
    </TableActionsPopover>
  );
};
