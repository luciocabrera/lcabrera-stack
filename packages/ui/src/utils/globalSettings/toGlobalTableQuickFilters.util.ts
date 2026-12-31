import { isTableQuickFilterKeys } from '#ui/components/Table/utils/isTableQuickFilterKeys.util';

import { createSettingsRecordParser } from './createSettingsRecordParser.util';

export const toGlobalTableQuickFilters = createSettingsRecordParser(
  isTableQuickFilterKeys,
);
