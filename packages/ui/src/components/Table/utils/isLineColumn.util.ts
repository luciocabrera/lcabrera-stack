import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';

export const isLineColumn = <TData>({
  key,
  renderLines,
}: Pick<TableColumn<TData>, 'key' | 'renderLines'>) =>
  renderLines !== undefined && key !== ACTIONS_COLUMN_KEY;
