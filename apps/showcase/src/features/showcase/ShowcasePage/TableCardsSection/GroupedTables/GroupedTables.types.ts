import type { TableGroupRow } from '@lcabrera/ui/components/Table/Table.types';

export type WorkshopCost = TableGroupRow & {
  readonly deposit?: number;
  readonly id?: number;
  readonly paidCents?: number;
  readonly workshop?: string;
};
