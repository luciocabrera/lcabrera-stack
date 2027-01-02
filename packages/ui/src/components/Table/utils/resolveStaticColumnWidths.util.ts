import type { TableColumn } from '../Table.types';

import { resolveColumnMinWidth } from './resolveColumnMinWidth.util';
import { resolveColumnWidth } from './resolveColumnWidth.util';

type ResolveStaticColumnWidthsArgs<TData> = Pick<
  TableColumn<TData>,
  'maxWidth' | 'minWidth' | 'rowActions' | 'width'
> & {
  readonly isPinned?: boolean;
  readonly sizedWidth?: number;
};

export const resolveStaticColumnWidths = <TData>({
  isPinned = false,
  maxWidth,
  minWidth,
  rowActions,
  sizedWidth,
  width,
}: ResolveStaticColumnWidthsArgs<TData>) => {
  if (isPinned || sizedWidth !== undefined) {
    const exactWidth = resolveColumnWidth({
      column: { maxWidth, minWidth, width },
      sizedWidth,
    });

    return {
      maxWidth: rowActions === undefined ? exactWidth : undefined,
      minWidth: exactWidth,
      width: exactWidth,
    };
  }

  return {
    maxWidth,
    minWidth: resolveColumnMinWidth({ maxWidth, minWidth }),
    width: width === 'fill' ? '100%' : width,
  };
};

export type TableStaticColumnWidths = ReturnType<
  typeof resolveStaticColumnWidths
>;
