import type { TableLayoutMode } from '#ui/components/Table/Table.types';

import type { ResizeHandlePlace } from '../ResizeHandle/ResizeHandle.types';

type ResolveHandlePlaceArgs = {
  readonly hasCornerRoom?: boolean;
  readonly isLastColumn: boolean | undefined;
  readonly layout: TableLayoutMode;
};

/** A handle across the end of the last column would make a static table scroll, and the settings button in the corner would cover it. */
export const resolveHandlePlace = ({
  hasCornerRoom = false,
  isLastColumn,
  layout,
}: ResolveHandlePlaceArgs): ResizeHandlePlace => {
  if (hasCornerRoom) return 'corner';

  return isLastColumn && layout === 'static' ? 'end' : 'between';
};
