import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type TableQuickFieldProps = {
  readonly children: ReactNode;
  readonly customStylex?: StyleXStyles;
  readonly hasWritten: boolean;
  readonly summary: string | undefined;
  readonly summaryId: string;
  readonly summaryStylex?: StyleXStyles;
};
