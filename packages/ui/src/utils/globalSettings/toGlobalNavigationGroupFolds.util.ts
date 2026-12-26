import { isObject } from '@lcabrera/utils/guards/is-object.util';

import type {
  GlobalNavigationCollapsedPreference,
  GlobalNavigationGroupFolds,
} from '#ui/types/globalSettings.types';

import { isNavigationCollapsedPreference } from './isNavigationCollapsedPreference.util';

const isGroupFoldEntry = (
  entry: [string, unknown],
): entry is [string, GlobalNavigationCollapsedPreference] =>
  isNavigationCollapsedPreference(entry[1]);

export const toGlobalNavigationGroupFolds = (value: unknown) => {
  if (!isObject(value) || Array.isArray(value)) {
    return;
  }

  const folds: GlobalNavigationGroupFolds = Object.fromEntries(
    Object.entries(value).filter(isGroupFoldEntry),
  );

  return folds;
};
