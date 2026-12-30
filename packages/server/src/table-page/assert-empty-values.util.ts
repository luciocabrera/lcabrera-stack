type AssertEmptyValuesArgs = {
  readonly columns: readonly string[];
  readonly emptyColumns: readonly string[];
  readonly primaryKey: string;
};

export const assertEmptyValues = ({
  columns,
  emptyColumns,
  primaryKey,
}: AssertEmptyValuesArgs) => {
  const unknown = emptyColumns.find((column) => !columns.includes(column));

  if (unknown !== undefined) {
    throw new RangeError(
      `emptyValues names the column "${unknown}", which is not one of the allowed columns.`,
    );
  }

  if (emptyColumns.includes(primaryKey)) {
    throw new RangeError(
      `emptyValues names the primary key "${primaryKey}", which has no empty values to place.`,
    );
  }
};
