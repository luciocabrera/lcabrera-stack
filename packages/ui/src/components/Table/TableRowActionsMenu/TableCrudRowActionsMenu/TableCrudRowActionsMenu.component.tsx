import { useFetcher } from 'react-router';

import { TableActionsPopover } from '#ui/components/Table/TableActionsPopover';
import { useLabels } from '#ui/hooks/useLabels.hook';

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
  const labels = useLabels();
  const deleteActionPath = useGetTableDeleteActionPath();
  const fetcher = useFetcher();
  const resolvedTitleSingular =
    useGetTableTitleSingular() ?? labels.table.record;

  return (
    <TableActionsPopover
      ariaLabel={labels.table.rowActions}
      isDisabled={isLoadingState}
      label={labels.table.rowActions}
    >
      {({ closeMenu }) => {
        const handleDelete = () => {
          if (!deleteActionPath) return;

          const shouldDelete = globalThis.confirm(
            labels.table.deleteConfirm(resolvedTitleSingular),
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
