import type { ReactNode } from 'react';

export type TableQuickFieldProps = {
  readonly children: ReactNode;
  readonly hasWritten: boolean;
  readonly isSummaryHidden?: boolean;
  readonly isWide?: boolean;
  readonly summary: string | undefined;
  readonly summaryId: string;
};
