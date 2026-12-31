import type { SavedTableWidths } from '#ui/types/globalSettings.types';

import {
  COLUMN_HASH_LENGTH,
  TABLE_HASH_LENGTH,
  WIDTH_UNITS_PER_PIXEL,
} from './tableWidths.constants';
import { toShortHash } from './toShortHash.util';

type ReadTableWidthsArgs = {
  readonly columnKeys: readonly string[];
  readonly saved: SavedTableWidths | undefined;
  readonly tableKey: string;
};

const RADIX = 36;

/** Each column of a table: its hash and its width, `COLUMN_HASH_LENGTH` and `WIDTH_LENGTH` characters. */
const COLUMN_ENTRIES = /.{8}/gu;

/** The saved width of each of these columns, for the ones that have one. */
export const readTableWidths = ({
  columnKeys,
  saved = [],
  tableKey,
}: ReadTableWidthsArgs): Readonly<Record<string, number>> => {
  const tableHash = toShortHash({ length: TABLE_HASH_LENGTH, text: tableKey });
  const columns =
    saved
      .find((entry) => entry.startsWith(tableHash))
      ?.slice(TABLE_HASH_LENGTH)
      .match(COLUMN_ENTRIES) ?? [];
  const widths = new Map(
    columns.map(
      (column) =>
        [
          column.slice(0, COLUMN_HASH_LENGTH),
          Number.parseInt(column.slice(COLUMN_HASH_LENGTH), RADIX) /
            WIDTH_UNITS_PER_PIXEL,
        ] as const,
    ),
  );

  return Object.fromEntries(
    columnKeys.flatMap((key) => {
      const width = widths.get(
        toShortHash({ length: COLUMN_HASH_LENGTH, text: key }),
      );

      return width ? [[key, width]] : [];
    }),
  );
};
