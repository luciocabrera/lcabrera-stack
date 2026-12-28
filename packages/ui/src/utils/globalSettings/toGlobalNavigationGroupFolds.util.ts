import { createSettingsRecordParser } from './createSettingsRecordParser.util';
import { isNavigationCollapsedPreference } from './isNavigationCollapsedPreference.util';

export const toGlobalNavigationGroupFolds = createSettingsRecordParser(
  isNavigationCollapsedPreference,
);
