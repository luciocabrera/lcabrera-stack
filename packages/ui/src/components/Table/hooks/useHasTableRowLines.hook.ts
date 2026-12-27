import { use } from 'react';

import { useGetPinnedColumnPartition } from '../contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { isLineColumn } from '../utils/isLineColumn.util';

export const useHasTableRowLines = () => {
  const { layout } = use(TablePresentationContext);
  const { centerCols, leftPinnedCols, rightPinnedCols } =
    useGetPinnedColumnPartition();

  return (
    layout === 'static' &&
    [leftPinnedCols, centerCols, rightPinnedCols].some((columns) =>
      columns.some((column) => isLineColumn(column)),
    )
  );
};
