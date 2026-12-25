import type { ReactNode } from 'react';

import type { TableGroupKeyCellProps } from '../TableGroupKeyCell.types';

export type TableGroupKeyCellViewProps = Omit<
  TableGroupKeyCellProps,
  'drawing' | 'period'
> & {
  readonly content: ReactNode;
  readonly isInnermost: boolean;
  readonly text: string;
};
