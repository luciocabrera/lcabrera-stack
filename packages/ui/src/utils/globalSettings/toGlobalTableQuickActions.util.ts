import { isTableQuickActions } from '#ui/components/Table/utils/isTableQuickActions.util';

import { createSettingsRecordParser } from './createSettingsRecordParser.util';

export const toGlobalTableQuickActions =
  createSettingsRecordParser(isTableQuickActions);
