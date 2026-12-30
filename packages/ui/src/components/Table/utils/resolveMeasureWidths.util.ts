import type { TableColumn } from '../Table.types';

import { DEFAULT_MIN_COLUMN_WIDTH } from '../Table.constants';
import { resolveDeclaredWidth } from './resolveDeclaredWidth.util';
import { resolveGroupedColumnWidthBand } from './resolveGroupedColumnWidthBand.util';
import { resolveMaxWidthWithRoom } from './resolveMaxWidthWithRoom.util';

/** The widths of a sum or count: the grouped band, or, in a column that grows with its cells, from the least width of the column it measures. */
export const resolveMeasureWidths = <TData>({
  isContentSized,
  minWidth,
}: Pick<TableColumn<TData>, 'isContentSized' | 'minWidth'>) => {
  const band = resolveGroupedColumnWidthBand();

  if (isContentSized !== true) return band;

  const leastWidth =
    minWidth ??
    resolveDeclaredWidth({
      declared: import.meta.env.VITE_TABLE_AGGREGATE_MIN_WIDTH,
      fallback: DEFAULT_MIN_COLUMN_WIDTH,
    });

  return {
    isContentSized,
    maxWidth: resolveMaxWidthWithRoom({ band, minWidth: leastWidth }),
    minWidth: leastWidth,
    shouldFitLabel: true,
  };
};
