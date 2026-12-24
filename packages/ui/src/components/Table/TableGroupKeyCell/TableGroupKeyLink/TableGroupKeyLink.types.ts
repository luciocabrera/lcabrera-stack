import type { ReactNode } from 'react';

import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';

export type TableGroupKeyLinkProps = {
  readonly groupingKeys: readonly string[];
  readonly summary: TableGroupRowSummary;
  readonly text: ReactNode;
};
