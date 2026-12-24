import type { ReactNode } from 'react';

import type { TableGroupKeyCellViewProps } from '../TableGroupKeyCellView/TableGroupKeyCellView.types';

export type TableGroupKeyDrawnCellProps = Omit<
  TableGroupKeyCellViewProps,
  'content'
> & {
  readonly renderedKey: ReactNode;
};
