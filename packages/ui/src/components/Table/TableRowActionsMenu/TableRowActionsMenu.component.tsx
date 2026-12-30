import type { TableRowActionsMenuProps } from './TableRowActionsMenu.types';

import { useGetColumns } from '../contexts/TableConfig/columns/selectors';
import { useGetTableCrud } from '../contexts/TableConfig/meta/selectors';
import { useTableCardFields } from '../hooks/useTableCardFields.hook';
import { resolveCrudRowId } from '../utils/resolveCrudRowId.util';
import { resolveRowLabel } from '../utils/resolveRowLabel.util';
import { TableCrudRowActionsMenu } from './TableCrudRowActionsMenu/TableCrudRowActionsMenu.component';
import { TableRowActionsContent } from './TableRowActionsContent/TableRowActionsContent.component';

export const TableRowActionsMenu = <TData extends Record<string, unknown>>({
  customActions,
  isLoadingState = false,
  layout,
  row,
  rowActions,
}: TableRowActionsMenuProps<TData>) => {
  const crud = useGetTableCrud();
  const columns = useGetColumns<TData>();
  const cardFields = useTableCardFields(columns);
  const rowId = crud && resolveCrudRowId({ columns, row });
  const shared = {
    customActions,
    isLoadingState,
    layout,
    rowLabel: resolveRowLabel({ cardFields, columns, row }),
  };

  if (crud !== undefined && rowId !== undefined) {
    return (
      <TableCrudRowActionsMenu
        {...shared}
        crud={crud}
        rowActions={rowActions}
        rowId={rowId}
      />
    );
  }

  if (rowActions === undefined) return customActions;

  return <TableRowActionsContent {...shared} actions={rowActions} />;
};
