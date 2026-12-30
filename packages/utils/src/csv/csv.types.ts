export type CsvColumn<TRow> = {
  /** Reads the column's value from a row. Format a date yourself. */
  readonly getValue: (row: TRow) => CsvValue;
  /** The text of the column in the first line. */
  readonly header: string;
};

/** `null` and `undefined` are written as an empty field. */
export type CsvValue = boolean | null | number | string | undefined;
