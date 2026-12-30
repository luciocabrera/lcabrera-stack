import { createSettingsRecordParser } from './createSettingsRecordParser.util';

const isHidden = (value: unknown): value is 'hidden' => value === 'hidden';

export const toGlobalTableSortSigns = createSettingsRecordParser(isHidden);
