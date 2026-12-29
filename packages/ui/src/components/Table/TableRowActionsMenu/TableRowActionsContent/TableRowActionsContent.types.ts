import type { ReactNode } from 'react';

import type { TableRowAction } from '#ui/components/Table/Table.types';

import type { TableRowActionButtonProps } from '../TableRowActionButton/TableRowActionButton.types';

export type TableRowActionsContentProps = Omit<
  TableRowActionButtonProps,
  'action'
> & {
  readonly actions: readonly TableRowAction[];
  readonly customActions?: ReactNode;
  /** Keeps the menu for a single action, as a table with only `crud` always had. */
  readonly isAlwaysMenu?: boolean;
};
