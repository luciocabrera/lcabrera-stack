import { isObject } from '@lcabrera/utils/guards/is-object.util';

import { isTableDensity } from '#ui/components/Table/utils/isTableDensity.util';

import { toGlobalTableQuickActions } from './toGlobalTableQuickActions.util';
import { toGlobalTableQuickFilters } from './toGlobalTableQuickFilters.util';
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

  const quickActions = toGlobalTableQuickActions(value.quickActions);
  const quickFilters = toGlobalTableQuickFilters(value.quickFilters);
  const sortSigns = toGlobalTableSortSigns(value.sortSigns);
  const views = toGlobalTableViews(value.views);

  return {
    density,
    headerDensity,
    quickActions,
    quickFilters,
    sortSigns,
    titleDensity,
    views,
  };
};
