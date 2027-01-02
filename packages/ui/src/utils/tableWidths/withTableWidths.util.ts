import type { SavedTableWidths } from '#ui/types/globalSettings.types';

import { serializeTableWidths } from './serializeTableWidths.util';
import {
  COLUMN_HASH_LENGTH,
  MAX_TABLE_WIDTHS_LENGTH,
  TABLE_HASH_LENGTH,
  WIDTH_LENGTH,
  WIDTH_UNITS_PER_PIXEL,
} from './tableWidths.constants';
import { toShortHash } from './toShortHash.util';

type WithTableWidthsArgs = {
  readonly saved: SavedTableWidths | undefined;
  readonly tableKey: string;
  readonly widths: Readonly<Record<string, number>>;
};

const RADIX = 36;

const MAX_UNITS = RADIX ** WIDTH_LENGTH - 1;

const toColumn = ([key, width]: readonly [string, number]) => {
  const units = Math.min(Math.round(width * WIDTH_UNITS_PER_PIXEL), MAX_UNITS);

  return `${toShortHash({ length: COLUMN_HASH_LENGTH, text: key })}${units.toString(RADIX).padStart(WIDTH_LENGTH, '0')}`;
};

const dropOldest = (entries: SavedTableWidths): SavedTableWidths =>
  serializeTableWidths(entries).length > MAX_TABLE_WIDTHS_LENGTH
    ? dropOldest(entries.slice(0, -1))
    : entries;

/** The saved widths with those of one table in front. A table without widths is taken out, and when they no longer fit, the tables changed longest ago go first. */
export const withTableWidths = ({
  saved = [],
  tableKey,
  widths,
}: WithTableWidthsArgs): SavedTableWidths => {
  const tableHash = toShortHash({ length: TABLE_HASH_LENGTH, text: tableKey });
  const others = saved.filter((entry) => !entry.startsWith(tableHash));
  const columns = Object.entries(widths)
    .filter(([, width]) => Number.isFinite(width))
    .map((entry) => toColumn(entry));

  return columns.length === 0
    ? others
    : dropOldest([`${tableHash}${columns.join('')}`, ...others]);
};
