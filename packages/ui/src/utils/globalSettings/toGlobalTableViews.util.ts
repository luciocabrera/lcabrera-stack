import { isTableViewMode } from '#ui/components/Table/utils/isTableViewMode.util';

import { createSettingsRecordParser } from './createSettingsRecordParser.util';

export const toGlobalTableViews = createSettingsRecordParser(isTableViewMode);
