import type { TableLayoutMode } from '../Table.types';

import { resolveAriaRowCount } from './resolveGridRowIndexing.util';
import { resolveTableRole } from './resolveTableRole.util';

type ResolveTableSemanticsArgs<TFocusProps> = {
  readonly gridFocusProps: TFocusProps;
  readonly hasFooter: boolean;
  readonly hasUnloadedRows: boolean;
  readonly isLoading: boolean;
  readonly isTreeGrid: boolean;
  readonly layout: TableLayoutMode;
  readonly totalRows: number;
};

export const resolveTableSemantics = <TFocusProps extends object>({
  gridFocusProps,
  hasFooter,
  hasUnloadedRows,
  isLoading,
  isTreeGrid,
  layout,
  totalRows,
}: ResolveTableSemanticsArgs<TFocusProps>) => {
  const role = resolveTableRole({ isTreeGrid, layout });

  if (layout === 'static' && !hasUnloadedRows) return { role };

  const counted = {
    'aria-rowcount': resolveAriaRowCount({ hasFooter, isLoading, totalRows }),
    role,
  };

  return layout === 'static' ? counted : { ...gridFocusProps, ...counted };
};
