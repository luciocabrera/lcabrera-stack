import type { TableColumn } from '../../Table.types';

export type TableQuickChoiceProps = {
  readonly column: TableColumn<Record<string, unknown>>;
  readonly onWrite: () => void;
};
