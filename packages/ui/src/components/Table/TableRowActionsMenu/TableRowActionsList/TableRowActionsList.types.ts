import type { ReactNode } from 'react';

import type { TableRowAction } from '#ui/components/Table/Table.types';

export type TableRowActionsListProps = {
  readonly actions: readonly TableRowAction[];
  readonly closeMenu: () => void;
  readonly customActions?: ReactNode;
  readonly isPlaced: boolean;
};
