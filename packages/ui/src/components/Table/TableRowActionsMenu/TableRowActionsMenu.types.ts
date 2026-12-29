import type { ReactNode } from 'react';

import type { TableLayoutMode, TableRowAction } from '../Table.types';

export type TableRowActionsMenuProps<TData extends Record<string, unknown>> = {
  readonly customActions?: ReactNode;
  readonly isLoadingState?: boolean;
  readonly layout?: TableLayoutMode;
  readonly row: TData;
  readonly rowActions?: readonly TableRowAction[];
};
