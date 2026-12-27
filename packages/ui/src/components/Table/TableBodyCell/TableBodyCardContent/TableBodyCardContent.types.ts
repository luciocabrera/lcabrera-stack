import type { ReactNode } from 'react';

import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

export type TableBodyCardContentProps = {
  readonly card: TableCard | undefined;
  readonly children: ReactNode;
  readonly isLabelInContent: boolean;
};
