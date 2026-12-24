import type { ReactNode } from 'react';

import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';

export type TableGroupKeyCellProps = {
  readonly columnKey: string;
  readonly disclosure: TableGroupDisclosureState | undefined;
  readonly groupingKeys: readonly string[];
  /** Never true for the row's own innermost level. */
  readonly isCarried: boolean;
  /** What the column's cell renderer drew for this row's key; unset draws the key's label. */
  readonly renderedKey?: ReactNode;
  readonly summary: TableGroupRowSummary;
};
