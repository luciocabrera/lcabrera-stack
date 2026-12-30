import type { TableColumn } from '../Table.types';
import type { DeclaredQuickFilter } from './TableQuickFilters.types';

import { resolveColumnCapabilities } from '../utils/resolveColumnCapabilities.util';

type GetQuickControlsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly quickFilters: readonly DeclaredQuickFilter[];
};

const resolveQuickControl = <TData>(column: TableColumn<TData>) => {
  const { dataType = 'string', filterOptionsDescriptor } = column;

  if (!resolveColumnCapabilities(column).isFilterable) return;
  if (dataType === 'boolean') return 'choice';
  if (dataType === 'date') return 'dates';
  if (dataType !== 'string') return;

  return filterOptionsDescriptor?.kind === 'static' ? 'choice' : 'search';
};

export const getQuickControls = <TData>({
  columns,
  quickFilters,
}: GetQuickControlsArgs<TData>) =>
  quickFilters.flatMap(({ columnKey, placeholder }) =>
    columns
      .filter((column) => column.key === columnKey)
      .flatMap((column) => {
        const control = resolveQuickControl(column);

        return control === undefined ? [] : [{ column, control, placeholder }];
      }),
  );
