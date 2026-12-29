import type { TableColumn } from '../../Table.types';

export type TableQuickSearchProps = {
  readonly column: TableColumn<Record<string, unknown>>;
  readonly placeholder?: string;
};
