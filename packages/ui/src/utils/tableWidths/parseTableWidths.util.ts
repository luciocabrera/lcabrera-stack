import type { SavedTableWidths } from '#ui/types/globalSettings.types';

import {
  COLUMN_HASH_LENGTH,
  MAX_TABLE_WIDTHS_LENGTH,
  TABLE_HASH_LENGTH,
  WIDTH_LENGTH,
} from './tableWidths.constants';

/** One table with at least one column. */
const TABLE_ENTRY = /^[\da-z]{13,}$/u;

const isTableEntry = (entry: string) =>
  TABLE_ENTRY.test(entry) &&
  (entry.length - TABLE_HASH_LENGTH) % (COLUMN_HASH_LENGTH + WIDTH_LENGTH) ===
    0;

/** `undefined` for a value the package did not write. */
export const parseTableWidths = (
  value: string | undefined,
): SavedTableWidths | undefined => {
  if (value === undefined || value.length > MAX_TABLE_WIDTHS_LENGTH) return;

  const entries = value.split('.');

  return entries.every((entry) => isTableEntry(entry)) ? entries : undefined;
};
