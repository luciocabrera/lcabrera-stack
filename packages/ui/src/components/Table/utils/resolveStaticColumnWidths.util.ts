import type { TableColumn } from '../Table.types';

import { resolveColumnMinWidth } from './resolveColumnMinWidth.util';
import { resolveColumnStartWidth } from './resolveColumnStartWidth.util';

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
  if (isPinned) {
    const pinnedWidth =
      sizedWidth ?? resolveColumnStartWidth({ maxWidth, minWidth, width });

    return {
      maxWidth: rowActions === undefined ? pinnedWidth : undefined,
      minWidth: pinnedWidth,
      width: pinnedWidth,
    };
  }

  return {
    maxWidth,
    minWidth: resolveColumnMinWidth({ maxWidth, minWidth }),
    width: sizedWidth ?? (width === 'fill' ? '100%' : width),
  };
};

export type TableStaticColumnWidths = ReturnType<
  typeof resolveStaticColumnWidths
>;
