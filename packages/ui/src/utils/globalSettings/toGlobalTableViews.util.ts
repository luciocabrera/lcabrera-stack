import { isObject } from '@lcabrera/utils/guards/is-object.util';

import type { TableViewMode } from '#ui/components/Table/Table.types';
import type { GlobalTableViews } from '#ui/types/globalSettings.types';

import { isTableViewMode } from '#ui/components/Table/utils/isTableViewMode.util';

const isTableViewEntry = (
  entry: [string, unknown],
): entry is [string, TableViewMode] => isTableViewMode(entry[1]);

export const toGlobalTableViews = (value: unknown) => {
  if (!isObject(value) || Array.isArray(value)) {
    return;
  }

  const views: GlobalTableViews = Object.fromEntries(
    Object.entries(value).filter(isTableViewEntry),
  );

  return views;
};
