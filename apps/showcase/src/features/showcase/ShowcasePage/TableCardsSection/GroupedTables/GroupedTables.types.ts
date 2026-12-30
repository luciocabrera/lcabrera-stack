import type {
  TableChromeState,
  TableGroupingState,
  TableGroupRow,
} from '@lcabrera/ui/components/Table/Table.types';

export type RenderCostsArgs = {
  readonly dataPromise?: Promise<readonly WorkshopCost[]>;
  readonly grouping: Partial<TableGroupingState>;
  readonly settings?: Partial<TableChromeState>;
  readonly title: string;
};

export type WorkshopCost = TableGroupRow & {
  readonly deposit?: number;
  readonly paidCents?: number;
  readonly state?: string;
  readonly workshop?: string;
};
