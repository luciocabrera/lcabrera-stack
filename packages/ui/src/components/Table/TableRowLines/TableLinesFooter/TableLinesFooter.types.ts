import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { TableColumn } from '#ui/components/Table/Table.types';

export type TableLinesFooterProps<TData extends Record<string, unknown>> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly content: ReactNode;
  readonly customStylex?: StyleXStyles;
  readonly lineCount: number;
};
