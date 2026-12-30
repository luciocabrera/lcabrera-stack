import type { TableColumn } from '../Table.types';

import { resolveDeclaredGroupingKeys } from './resolveDeclaredGroupingKeys.util';
import { resolveGroupedColumnWidthBand } from './resolveGroupedColumnWidthBand.util';
import { resolveMaxWidthWithRoom } from './resolveMaxWidthWithRoom.util';
import { resolveMeasureWidths } from './resolveMeasureWidths.util';

type WithGroupedColumnWidthsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly groupingKeys: readonly string[];
};

export const withGroupedColumnWidths = <TData>({
  columns,
  groupingKeys,
}: WithGroupedColumnWidthsArgs<TData>) => {
  const keys = resolveDeclaredGroupingKeys({ columns, groupingKeys });

  if (keys.length === 0) return columns;

  const band = resolveGroupedColumnWidthBand();
  const groupKeys = new Set<string>(keys);

  return columns.map((column) => {
    if (column.isContentSized !== true) return { ...column, ...band };

    if (!groupKeys.has(column.key))
      return { ...column, ...resolveMeasureWidths(column) };

    const minWidth =
      typeof column.width === 'number' ? column.width : band.minWidth;

    return {
      ...column,
      maxWidth: resolveMaxWidthWithRoom({ band, minWidth }),
      minWidth,
    };
  });
};
