import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type TableSpanningCellProps = {
  readonly children: ReactNode;
  readonly customStylex: StyleXStyles;
};
