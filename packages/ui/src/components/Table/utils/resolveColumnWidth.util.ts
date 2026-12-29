import type { TableColumn } from '../Table.types';

import { resolveColumnMinWidth } from './resolveColumnMinWidth.util';
import { resolveColumnStartWidth } from './resolveColumnStartWidth.util';

type ResolveColumnWidthArgs<TData> = {
  readonly column: Pick<TableColumn<TData>, 'maxWidth' | 'minWidth' | 'width'>;
  readonly sizedWidth?: number;
};

export const resolveColumnWidth = <TData>({
  column,
  sizedWidth,
}: ResolveColumnWidthArgs<TData>) =>
  sizedWidth === undefined
    ? resolveColumnStartWidth(column)
    : Math.max(sizedWidth, resolveColumnMinWidth(column));
