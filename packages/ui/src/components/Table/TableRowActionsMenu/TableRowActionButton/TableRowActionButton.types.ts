import type {
  TableLayoutMode,
  TableRowAction,
} from '#ui/components/Table/Table.types';

export type TableRowActionButtonProps = {
  readonly action: TableRowAction;
  readonly isLoadingState: boolean;
  readonly layout?: TableLayoutMode;
  readonly rowLabel: string;
};
