import { isObject } from '@lcabrera/utils/guards/is-object.util';

import { isTableDensity } from '#ui/components/Table/utils/isTableDensity.util';

import { toGlobalTableSortSigns } from './toGlobalTableSortSigns.util';
import { toGlobalTableViews } from './toGlobalTableViews.util';

export const toGlobalTableDisplayPreferences = (value: unknown) => {
  if (!isObject(value)) {
    return;
  }

  const density = isTableDensity(value.density) ? value.density : undefined;
  const headerDensity = isTableDensity(value.headerDensity)
    ? value.headerDensity
    : undefined;
  const titleDensity = isTableDensity(value.titleDensity)
    ? value.titleDensity
    : undefined;

  const sortSigns = toGlobalTableSortSigns(value.sortSigns);
  const views = toGlobalTableViews(value.views);

  return { density, headerDensity, sortSigns, titleDensity, views };
};
