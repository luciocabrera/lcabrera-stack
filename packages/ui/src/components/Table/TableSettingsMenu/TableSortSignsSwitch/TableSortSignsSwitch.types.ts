import type { TableViewMode } from '../../Table.types';

export type TableSortSignsSwitchProps = {
  readonly areShown: boolean;
  readonly isDisabled?: boolean;
  readonly onChange: (areShown: boolean) => void;
  readonly view: TableViewMode;
};
