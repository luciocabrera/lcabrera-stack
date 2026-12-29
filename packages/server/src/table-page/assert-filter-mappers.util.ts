import type { ColumnFilterMapper } from '../filters/filters.types.ts';

type AssertFilterMappersArgs = {
  readonly columns: readonly string[];
  readonly filterMappers: Readonly<Partial<Record<string, ColumnFilterMapper>>>;
};

export const assertFilterMappers = ({
  columns,
  filterMappers,
}: AssertFilterMappersArgs) => {
  const unknown = Object.keys(filterMappers).find(
    (column) => !columns.includes(column),
  );

  if (unknown !== undefined) {
    throw new RangeError(
      `filterMappers names the column "${unknown}", which is not one of the allowed columns.`,
    );
  }
};
