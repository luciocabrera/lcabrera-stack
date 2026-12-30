import type { ResolveHeaderSizeStyleArgs } from './resolveHeaderSizeStyle.util';

import { tableHeaderCellStyles } from '../TableHeaderCell.stylex';
import { resolveHeaderSizeStyle } from './resolveHeaderSizeStyle.util';

const CELL_ALIGN_STYLES = {
  center: tableHeaderCellStyles.alignCenter,
  end: tableHeaderCellStyles.alignEnd,
  start: tableHeaderCellStyles.alignStart,
} as const;

export const getHeaderLayoutStyles = <TData>(
  args: ResolveHeaderSizeStyleArgs<TData>,
) => {
  const { align } = args.column;

  return [
    resolveHeaderSizeStyle(args),
    ...(align === undefined ? [] : [CELL_ALIGN_STYLES[align]]),
  ];
};
