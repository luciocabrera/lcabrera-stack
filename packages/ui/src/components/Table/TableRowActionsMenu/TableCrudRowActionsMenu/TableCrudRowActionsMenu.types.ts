import type {
  TableCrudConfig,
  TableRowAction,
} from '#ui/components/Table/Table.types';

import type { TableRowActionsContentProps } from '../TableRowActionsContent/TableRowActionsContent.types';

export type TableCrudRowActionsMenuProps = Omit<
  TableRowActionsContentProps,
  'actions' | 'isAlwaysMenu'
> & {
  readonly crud: TableCrudConfig;
  readonly rowActions?: readonly TableRowAction[];
  readonly rowId: string;
};
