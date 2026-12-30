import type { TableViewMode } from '../../Table.types';

export type TableViewOptionsProps = {
  readonly headingId: string;
  readonly isDisabled?: boolean;
  readonly onChange: (view: TableViewMode) => void;
  readonly view: TableViewMode;
};
