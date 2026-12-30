import type { TableGroupRow } from '@lcabrera/ui/components/Table/Table.types';

export type WorkshopCost = TableGroupRow & {
  readonly deposit?: number;
  readonly paidCents?: number;
  readonly workshop?: string;
};
