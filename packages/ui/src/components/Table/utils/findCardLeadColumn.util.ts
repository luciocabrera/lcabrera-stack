import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { isLineColumn } from './isLineColumn.util';

type FindCardLeadColumnArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
};

export const findCardLeadColumn = <TData>({
  columns,
}: FindCardLeadColumnArgs<TData>) => {
  const slots = columns.filter(
    (column) => column.key !== ACTIONS_COLUMN_KEY && !isLineColumn(column),
  );

  return (
    slots.find(({ compact }) => compact === 'title') ??
    slots.find(({ compact = 'field' }) => compact === 'field')
  );
};
