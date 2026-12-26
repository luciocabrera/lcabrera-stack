import { isObject } from '@lcabrera/utils/guards/is-object.util';

import { isNavigationCollapsedPreference } from './isNavigationCollapsedPreference.util';
import { isNavigationSizePreference } from './isNavigationSizePreference.util';
import { toGlobalNavigationGroupFolds } from './toGlobalNavigationGroupFolds.util';

export const toGlobalNavigationPreferences = (value: unknown) => {
  if (!isObject(value)) {
    return;
  }

  const collapsed = isNavigationCollapsedPreference(value.collapsed)
    ? value.collapsed
    : undefined;
  const groups = toGlobalNavigationGroupFolds(value.groups);
  const size = isNavigationSizePreference(value.size) ? value.size : undefined;

  return { collapsed, groups, size };
};
