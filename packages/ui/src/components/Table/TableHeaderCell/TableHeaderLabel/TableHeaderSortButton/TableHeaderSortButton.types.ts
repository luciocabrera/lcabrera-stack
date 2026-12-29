import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { DataKey } from '#ui/components/Table/Table.types';
import type { SortDirection } from '#ui/types/ui.types';

export type TableHeaderSortButtonProps<TData> = {
  readonly children: ReactNode;
  readonly columnKey: DataKey<TData>;
  readonly customStylex?: StyleXStyles;
  readonly description?: string;
  readonly sortDirection?: SortDirection;
};
