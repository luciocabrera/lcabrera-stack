import type { CsvColumn } from './csv.types';

import { quoteCsvField } from './quote-csv-field.util';
import { toCsvText } from './to-csv-text.util';

type ToCsvArgs<TRow> = {
  readonly columns: readonly CsvColumn<TRow>[];
  /** Writes a number cell. Default: `String`, with a decimal point. */
  readonly formatNumber?: (value: number) => string;
  /** Goes between lines, not after the last one. Default: CRLF. */
  readonly lineEnd?: string;
  readonly rows: readonly TRow[];
  /** Default: a comma. A spreadsheet in a decimal-comma locale expects `;`. */
  readonly separator?: string;
  /** Puts `'` before text a spreadsheet would run as a formula. Default: `false`. */
  readonly shouldEscapeFormulas?: boolean;
};

export const toCsv = <TRow>({
  columns,
  formatNumber = String,
  lineEnd = '\r\n',
  rows,
  separator = ',',
  shouldEscapeFormulas = false,
}: ToCsvArgs<TRow>) => {
  const toLine = (texts: readonly string[]) =>
    texts.map((text) => quoteCsvField({ separator, text })).join(separator);
  const toTexts = (row: TRow) =>
    columns.map(({ getValue }) =>
      toCsvText({ formatNumber, shouldEscapeFormulas, value: getValue(row) }),
    );

  return [
    toLine(columns.map(({ header }) => header)),
    ...rows.map((row) => toLine(toTexts(row))),
  ].join(lineEnd);
};
